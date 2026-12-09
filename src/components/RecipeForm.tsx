import { FormEvent, useState } from "react";
import {
  CATEGORY_OPTIONS,
  createRecipe,
  extractApiErrorMessage,
  getCategoryIdByName,
  updateRecipe,
} from "../api/recipesApi";
import { Button, Field, Icon } from "../components";
import { FALLBACK_TART_IMAGE, safeImageSource } from "../recipes";
import { Ingredient, Recipe, RecipePayload } from "../types";

const DEFAULT_IMAGE = "/images/tomato-tart.png";

function isValidImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/")) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function RecipeForm({
  existing,
  cancel,
  onSaved,
}: {
  existing?: Recipe;
  cancel: () => void;
  onSaved: (saved: Recipe, isEdit: boolean) => void;
}) {
  const initialTotal = existing ? Math.max(Number(existing.time || 0), 0) : 0;
  const initialPrep = existing ? Math.min(15, initialTotal) : 15;
  const initialCook = existing ? Math.max(initialTotal - initialPrep, 0) : 15;

  const [title, setTitle] = useState(existing?.title ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [categoryName, setCategoryName] = useState(
    existing?.category ?? existing?.recipeCategory?.name ?? "",
  );
  const [image, setImage] = useState(existing?.image ?? "");
  const [previewBroken, setPreviewBroken] = useState(false);
  const [prep, setPrep] = useState(existing ? String(initialPrep) : "15");
  const [cook, setCook] = useState(existing ? String(initialCook) : "15");
  const [servings, setServings] = useState(
    existing?.servings ? String(existing.servings) : "4",
  );
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    existing?.ingredients?.length
      ? existing.ingredients.map((i) => ({ ...i }))
      : [{ name: "", amount: "", unit: "g" }],
  );
  const [steps, setSteps] = useState<string[]>(
    existing?.steps?.length ? [...existing.steps] : ["", ""],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);

  const trimmedImage = image.trim();
  const previewSrc =
    !previewBroken && trimmedImage && isValidImageUrl(trimmedImage)
      ? trimmedImage
      : existing?.image?.trim() || DEFAULT_IMAGE;

  const updateIngredient = (
    index: number,
    key: keyof Ingredient,
    value: string,
  ) =>
    setIngredients((items) =>
      items.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError("");

    const nextErrors: Record<string, string> = {};
    const prepNum = Number(prep);
    const cookNum = Number(cook);
    const totalTime =
      (Number.isFinite(prepNum) ? prepNum : 0) +
      (Number.isFinite(cookNum) ? cookNum : 0);
    const servingsNum = Number(servings);

    if (!title.trim()) nextErrors.title = "Add a clear recipe title.";
    if (!description.trim())
      nextErrors.description = "Write a short description.";
    if (!categoryName) nextErrors.category = "Choose a category.";
    if (!isValidImageUrl(image)) {
      nextErrors.image =
        "Enter a valid image URL (https://...) or path starting with /.";
    }
    if (prep === "" || !Number.isFinite(prepNum) || prepNum < 0) {
      nextErrors.prep = "Enter prep time (0 or more).";
    }
    if (cook === "" || !Number.isFinite(cookNum) || cookNum < 0) {
      nextErrors.cook = "Enter cook time (0 or more).";
    }
    if (!nextErrors.prep && !nextErrors.cook && totalTime <= 0) {
      nextErrors.cook = "Total time must be greater than 0 minutes.";
    }
    if (!servings.trim() || !Number.isFinite(servingsNum) || servingsNum < 1) {
      nextErrors.servings = "Enter at least 1 serving.";
    }

    const cleanedIngredients = ingredients
      .map((i) => ({
        name: i.name.trim(),
        amount: i.amount.trim(),
        unit: i.unit.trim(),
      }))
      .filter((i) => i.name.length > 0);

    if (cleanedIngredients.length === 0) {
      nextErrors.ingredients = "Add at least one ingredient.";
    } else if (cleanedIngredients.some((i) => !i.amount || !i.unit)) {
      nextErrors.ingredients = "Each ingredient needs a quantity and unit.";
    }

    const cleanedSteps = steps.map((s) => s.trim()).filter((s) => s.length > 0);
    if (cleanedSteps.length === 0) {
      nextErrors.steps = "Add at least one instruction.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const categoryId =
      existing?.categoryId && existing.category === categoryName
        ? existing.categoryId
        : getCategoryIdByName(categoryName);

    const finalImage = trimmedImage || existing?.image?.trim() || DEFAULT_IMAGE;

    const payload: RecipePayload = {
      ownerId: existing?.ownerId ?? 1,
      categoryId,
      title: title.trim(),
      description: description.trim(),
      time: totalTime,
      difficulty: existing?.difficulty ?? "Easy",
      image: finalImage,
      ingredients: cleanedIngredients,
      steps: cleanedSteps,
      servings: Math.round(servingsNum),
    };

    setSaving(true);
    try {
      const saved = existing
        ? await updateRecipe(existing.id, payload)
        : await createRecipe(payload);

      onSaved(
        {
          ...saved,
          category: saved.category || categoryName,
          image: saved.image || finalImage,
          author: existing?.author || saved.author || "Maya Chen",
          servings: saved.servings ?? Math.round(servingsNum),
        },
        Boolean(existing),
      );
    } catch (err) {
      setApiError(
        extractApiErrorMessage(
          err,
          existing
            ? "Could not update the recipe. Please check your input and try again."
            : "Could not save the recipe. Please check your input and try again.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="form-page">
      <div className="form-wrap">
        <button className="back-link" onClick={cancel}>
          <Icon name="back" size={18} /> Cancel and go back
        </button>
        <div className="page-title">
          <span className="script">
            {existing ? "Make a change" : "From your kitchen"}
          </span>
          <h1>{existing ? "Edit recipe" : "Add a new recipe"}</h1>
          <p>
            {existing
              ? "Update the details below and save your changes."
              : "Share something delicious with the Three Leaves community."}
          </p>
        </div>
        <form onSubmit={submit} noValidate>
          {Object.keys(errors).length > 0 && (
            <div className="form-alert">
              <Icon name="alert" />
              <div>
                <b>There are a few things to fix</b>
                <p>
                  Review the highlighted fields below, then try saving again.
                </p>
              </div>
            </div>
          )}
          {apiError && (
            <div className="form-alert" role="alert">
              <Icon name="alert" />
              <div>
                <b>Could not save to server</b>
                <p>{apiError}</p>
              </div>
            </div>
          )}
          <section className="form-section">
            <div className="section-number">01</div>
            <div className="section-fields">
              <h2>The basics</h2>
              <p>Give your recipe a name and tell us a little about it.</p>
              <Field label="Recipe title" required error={errors.title}>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Roasted tomato & burrata tart"
                />
              </Field>
              <Field
                label="Short description"
                required
                error={errors.description}
                help={`${description.length}/180 characters`}
              >
                <textarea
                  rows={3}
                  maxLength={180}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What makes this recipe special?"
                />
              </Field>
              <Field label="Category" required error={errors.category}>
                <div className="select-wrap">
                  <select
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                  >
                    <option value="">Choose a category</option>
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevron" size={17} />
                </div>
              </Field>

              <Field
                label="Photo URL"
                error={errors.image}
                help="Leave empty to use the default recipe photo."
              >
                <input
                  type="url"
                  value={image}
                  onChange={(e) => {
                    setImage(e.target.value);
                    setPreviewBroken(false);
                  }}
                  placeholder="https://... or /images/tomato-tart.png"
                />
              </Field>
              <div className="image-preview-box">
                <small>
                  {trimmedImage &&
                  !previewBroken &&
                  isValidImageUrl(trimmedImage)
                    ? "Preview of your chosen photo:"
                    : "Preview (using default photo):"}
                </small>
                <div className="image-preview-frame">
                  <img
                    src={safeImageSource(previewSrc)}
                    alt={
                      title.trim()
                        ? `${title.trim()} preview`
                        : "Recipe preview"
                    }
                    onError={() => {
                      if (!previewBroken) {
                        setPreviewBroken(true);
                      } else if (previewSrc !== FALLBACK_TART_IMAGE) {
                        setImage(FALLBACK_TART_IMAGE);
                      }
                    }}
                  />
                </div>
              </div>

              <div className="three-fields">
                <Field label="Prep time" required error={errors.prep}>
                  <div className="unit-input">
                    <input
                      type="number"
                      min="0"
                      value={prep}
                      onChange={(e) => setPrep(e.target.value)}
                    />
                    <span>min</span>
                  </div>
                </Field>
                <Field label="Cook time" required error={errors.cook}>
                  <div className="unit-input">
                    <input
                      type="number"
                      min="0"
                      value={cook}
                      onChange={(e) => setCook(e.target.value)}
                    />
                    <span>min</span>
                  </div>
                </Field>
                <Field label="Servings" required error={errors.servings}>
                  <div className="unit-input">
                    <input
                      type="number"
                      min="1"
                      value={servings}
                      onChange={(e) => setServings(e.target.value)}
                    />
                    <span>people</span>
                  </div>
                </Field>
              </div>
            </div>
          </section>
          <section className="form-section">
            <div className="section-number">02</div>
            <div className="section-fields">
              <h2>Ingredients</h2>
              <p>Add each ingredient with its quantity and unit.</p>
              <div
                className={`ingredient-list ${errors.ingredients ? "invalid-group" : ""}`}
              >
                <div className="ingredient-labels">
                  <span>Ingredient</span>
                  <span>Quantity</span>
                  <span>Unit</span>
                </div>
                {ingredients.map((item, index) => (
                  <div className="ingredient-row" key={index}>
                    <input
                      aria-label={`Ingredient ${index + 1}`}
                      value={item.name}
                      onChange={(e) =>
                        updateIngredient(index, "name", e.target.value)
                      }
                      placeholder="e.g. Cherry tomatoes"
                    />
                    <input
                      aria-label={`Quantity ${index + 1}`}
                      value={item.amount}
                      onChange={(e) =>
                        updateIngredient(index, "amount", e.target.value)
                      }
                      placeholder="500"
                    />
                    <select
                      aria-label={`Unit ${index + 1}`}
                      value={item.unit}
                      onChange={(e) =>
                        updateIngredient(index, "unit", e.target.value)
                      }
                    >
                      <option>g</option>
                      <option>kg</option>
                      <option>dl</option>
                      <option>ml</option>
                      <option>pcs</option>
                      <option>cup</option>
                      <option>tbsp</option>
                      <option>tsp</option>
                      <option>whole</option>
                    </select>
                    <button
                      type="button"
                      aria-label={`Remove ingredient ${index + 1}`}
                      onClick={() =>
                        setIngredients((v) => v.filter((_, i) => i !== index))
                      }
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                ))}
              </div>
              {errors.ingredients && (
                <span className="group-error">
                  <Icon name="alert" size={15} />
                  {errors.ingredients}
                </span>
              )}
              <Button
                kind="secondary"
                icon="plus"
                onClick={() =>
                  setIngredients((v) => [
                    ...v,
                    { name: "", amount: "", unit: "g" },
                  ])
                }
              >
                Add ingredient
              </Button>
            </div>
          </section>
          <section className="form-section">
            <div className="section-number">03</div>
            <div className="section-fields">
              <h2>Method</h2>
              <p>Keep each step simple and easy to follow.</p>
              <div
                className={
                  errors.steps ? "invalid-group steps-list" : "steps-list"
                }
              >
                {steps.map((step, index) => (
                  <div className="step-row" key={index}>
                    <span>{index + 1}</span>
                    <textarea
                      aria-label={`Step ${index + 1}`}
                      rows={2}
                      value={step}
                      onChange={(e) =>
                        setSteps((v) =>
                          v.map((s, i) => (i === index ? e.target.value : s)),
                        )
                      }
                      placeholder="Describe this step..."
                    />
                    <button
                      type="button"
                      aria-label={`Remove step ${index + 1}`}
                      onClick={() =>
                        setSteps((v) => v.filter((_, i) => i !== index))
                      }
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                ))}
              </div>
              {errors.steps && (
                <span className="group-error">
                  <Icon name="alert" size={15} />
                  {errors.steps}
                </span>
              )}
              <Button
                kind="secondary"
                icon="plus"
                onClick={() => setSteps((v) => [...v, ""])}
              >
                Add step
              </Button>
            </div>
          </section>
          <div className="form-footer">
            <p>
              <Icon name="check" size={17} /> Your recipe will be saved to the
              cookbook.
            </p>
            <div>
              <Button kind="text" onClick={cancel} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {existing ? "Save changes" : "Save recipe"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
