import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import {
  Button,
  DeleteDialog,
  Field,
  Footer,
  Header,
  Icon,
  Logo,
  MobileMenu,
  RecipeCard,
} from './components'
import { FALLBACK_TART_IMAGE } from './recipes'
import { getRecipes, getRecipe} from './lib/api'
import { Ingredient, Page, Recipe } from './types'

function Browse({ recipes, open }: { recipes: Recipe[]; open: (r: Recipe) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All recipes')
  const [sort, setSort] = useState('Newest')
  const categories = [
    'All recipes',
    'Breakfast',
    'Lunch',
    'Dinner',
    'Dessert',
    'Vegetarian',
    'Gluten-free',
  ]
  const visible = useMemo(() => {
    const q = query.toLowerCase()
    const filtered = recipes.filter(
      r =>
        (category === 'All recipes' || r.category === category) &&
        (r.title.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.ingredients.some(i => i.name.toLowerCase().includes(q))),
    )
    return [...filtered].sort((a, b) =>
      sort === 'Title A–Z'
        ? a.title.localeCompare(b.title)
        : sort === 'Quickest'
          ? a.time - b.time
          : b.id - a.id,
    )
  }, [recipes, query, category, sort])

  return (
    <main>
      <section className="browse-hero">
        <div className="eyebrow">
          <span /> Fresh from the kitchen
        </div>
        <h1>
          Find something
          <br />
          <em>wonderful</em> to cook.
        </h1>
        <p>
          Seasonal recipes, comforting favourites, and new ideas for gathering around the table.
        </p>
        <label className="hero-search">
          <Icon name="search" size={22} />
          <span className="sr-only">Search recipes</span>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search recipes, ingredients, or categories..."
          />
          <button onClick={() => setQuery('')} aria-label="Clear search">
            {query && <Icon name="close" size={17} />}
          </button>
        </label>
      </section>
      <section className="content-section">
        <div className="filter-row">
          <div className="chips" aria-label="Recipe categories">
            {categories.map(c => (
              <button
                key={c}
                className={category === c ? 'selected' : ''}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <label className="sort-select">
            <span>Sort by</span>
            <select value={sort} onChange={e => setSort(e.target.value)}>
              <option>Newest</option>
              <option>Title A–Z</option>
              <option>Quickest</option>
            </select>
            <Icon name="chevron" size={16} />
          </label>
        </div>
        <div className="results-heading">
          <div>
            <span className="script">Explore</span>
            <h2>{category === 'All recipes' ? 'All recipes' : category}</h2>
          </div>
          <p>
            {visible.length} {visible.length === 1 ? 'recipe' : 'recipes'}
          </p>
        </div>
        {visible.length ? (
          <div className="recipe-grid">
            {visible.map(recipe => (
              <RecipeCard key={recipe.id} recipe={recipe} open={() => open(recipe)} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-illustration">
              <Icon name="chef" size={42} />
            </span>
            <h2>No recipes found</h2>
            <p>
              We couldn’t find anything matching “{query}”. Try another search or clear your
              filters.
            </p>
            <Button
              kind="secondary"
              onClick={() => {
                setQuery('')
                setCategory('All recipes')
              }}
            >
              Clear all filters
            </Button>
          </div>
        )}
      </section>
    </main>
  )
}

function Detail({
  recipe,
  back,
  edit,
  remove,
  canManage,
  canViewFull,
  signIn,
}: {
  recipe: Recipe
  back: () => void
  edit: () => void
  remove: () => void
  canManage: boolean
  canViewFull: boolean
  signIn: () => void
}) {
  const visibleIngredients = canViewFull ? recipe.ingredients : recipe.ingredients.slice(0, 3)
  const visibleSteps = canViewFull ? recipe.steps : recipe.steps.slice(0, 1)
  return (
    <main className="detail-page">
      <div className="detail-wrap">
        <button className="back-link" onClick={back}>
          <Icon name="back" size={18} /> Back to all recipes
        </button>
        <div className="detail-hero">
          <div className="detail-image">
            <img
              src={recipe.image}
              alt={recipe.title}
              onError={e => {
                if (e.currentTarget.src !== FALLBACK_TART_IMAGE)
                  e.currentTarget.src = FALLBACK_TART_IMAGE
              }}
            />
          </div>
          <div className="detail-intro">
            <span className="detail-category">{recipe.category}</span>
            <h1>{recipe.title}</h1>
            <p>{recipe.description}</p>
            <div className="author">
              <span>
                {recipe.author
                  .split(' ')
                  .map(n => n[0])
                  .join('')}
              </span>
              <div>
                <small>Recipe by</small>
                <b>{recipe.author}</b>
              </div>
            </div>
            <div className="facts">
              <div>
                <small>PREP</small>
                <b>15 min</b>
              </div>
              <div>
                <small>COOK</small>
                <b>{recipe.time - 15} min</b>
              </div>
              <div>
                <small>SERVES</small>
                <b>4 people</b>
              </div>
              <div>
                <small>TOTAL</small>
                <b>{recipe.time} min</b>
              </div>
            </div>
            {canManage && (
              <div className="detail-actions">
                <Button kind="secondary" icon="edit" onClick={edit}>
                  Edit recipe
                </Button>
                <Button kind="text" icon="trash" onClick={remove}>
                  Delete
                </Button>
              </div>
            )}
          </div>
        </div>
        <div className="recipe-content">
          <section className="ingredients-panel">
            <span className="script">What you'll need</span>
            <h2>Ingredients</h2>
            <p>Serves 4</p>
            <ul>
              {visibleIngredients.map((i, index) => (
                <li key={index}>
                  <span>
                    {i.amount} {i.unit}
                  </span>
                  {i.name}
                </li>
              ))}
            </ul>
            {!canViewFull && recipe.ingredients.length > 3 && (
              <p className="preview-more">+ {recipe.ingredients.length - 3} more ingredients</p>
            )}
          </section>
          <section className="method-panel">
            <span className="script">Step by step</span>
            <h2>Method</h2>
            <ol>
              {visibleSteps.map((step, index) => (
                <li key={index}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
            {canViewFull ? (
              <aside className="cook-note">
                <span>
                  <Icon name="chef" />
                </span>
                <div>
                  <b>Cook’s note</b>
                  <p>Let the tart rest before adding the burrata so it stays creamy and fresh.</p>
                </div>
              </aside>
            ) : (
              <div className="recipe-lock">
                <span className="lock-icon">
                  <Icon name="chef" size={25} />
                </span>
                <div>
                  <small>MEMBERS’ RECIPE</small>
                  <h3>Ready to keep cooking?</h3>
                  <p>
                    Sign in to reveal the remaining {Math.max(recipe.steps.length - 1, 1)} steps,
                    the complete ingredient list, and the cook’s note.
                  </p>
                </div>
                <Button onClick={signIn}>Sign in for full recipe</Button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

function RecipeForm({
  existing,
  cancel,
  save,
}: {
  existing?: Recipe
  cancel: () => void
  save: (recipe: Recipe) => void
}) {
  const [title, setTitle] = useState(existing?.title ?? '')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [category, setCategory] = useState(existing?.category ?? '')
  const [prep, setPrep] = useState(existing ? '15' : '')
  const [cook, setCook] = useState(existing ? String(existing.time - 15) : '')
  const [servings, setServings] = useState(existing ? '4' : '')
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    existing?.ingredients ?? [{ name: '', amount: '', unit: 'g' }],
  )
  const [steps, setSteps] = useState<string[]>(existing?.steps ?? ['', ''])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const updateIngredient = (index: number, key: keyof Ingredient, value: string) =>
    setIngredients(items =>
      items.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    )
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!title.trim()) nextErrors.title = 'Add a clear recipe title.'
    if (!description.trim()) nextErrors.description = 'Write a short description.'
    if (!category) nextErrors.category = 'Choose a category.'
    if (!ingredients[0]?.name.trim()) nextErrors.ingredients = 'Add at least one ingredient.'
    if (!steps.some(s => s.trim())) nextErrors.steps = 'Add at least one instruction.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setSaving(true)
    window.setTimeout(
      () =>
        save({
          id: existing?.id ?? Date.now(),
          title,
          description,
          category,
          time: Number(prep || 0) + Number(cook || 0),
          difficulty: existing?.difficulty ?? 'Easy',
          image: existing?.image ?? '/images/tomato-tart.png',
          author: 'Maya Chen',
          ingredients: ingredients.filter(i => i.name.trim()),
          steps: steps.filter(s => s.trim()),
        }),
      700,
    )
  }
  return (
    <main className="form-page">
      <div className="form-wrap">
        <button className="back-link" onClick={cancel}>
          <Icon name="back" size={18} /> Cancel and go back
        </button>
        <div className="page-title">
          <span className="script">{existing ? 'Make a change' : 'From your kitchen'}</span>
          <h1>{existing ? 'Edit recipe' : 'Add a new recipe'}</h1>
          <p>
            {existing
              ? 'Update the details below and save your changes.'
              : 'Share something delicious with the Three Leaves community.'}
          </p>
        </div>
        <form onSubmit={submit} noValidate>
          {Object.keys(errors).length > 0 && (
            <div className="form-alert">
              <Icon name="alert" />
              <div>
                <b>There are a few things to fix</b>
                <p>Review the highlighted fields below, then try saving again.</p>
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
                  onChange={e => setTitle(e.target.value)}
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
                  onChange={e => setDescription(e.target.value)}
                  placeholder="What makes this recipe special?"
                />
              </Field>
              <Field label="Category" required error={errors.category}>
                <div className="select-wrap">
                  <select value={category} onChange={e => setCategory(e.target.value)}>
                    <option value="">Choose a category</option>
                    {['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Vegetarian', 'Gluten-free'].map(
                      c => (
                        <option key={c}>{c}</option>
                      ),
                    )}
                  </select>
                  <Icon name="chevron" size={17} />
                </div>
              </Field>
              <div className="three-fields">
                <Field label="Prep time" required>
                  <div className="unit-input">
                    <input
                      type="number"
                      min="0"
                      value={prep}
                      onChange={e => setPrep(e.target.value)}
                    />
                    <span>min</span>
                  </div>
                </Field>
                <Field label="Cook time" required>
                  <div className="unit-input">
                    <input
                      type="number"
                      min="0"
                      value={cook}
                      onChange={e => setCook(e.target.value)}
                    />
                    <span>min</span>
                  </div>
                </Field>
                <Field label="Servings" required>
                  <div className="unit-input">
                    <input
                      type="number"
                      min="1"
                      value={servings}
                      onChange={e => setServings(e.target.value)}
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
              <div className={`ingredient-list ${errors.ingredients ? 'invalid-group' : ''}`}>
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
                      onChange={e => updateIngredient(index, 'name', e.target.value)}
                      placeholder="e.g. Cherry tomatoes"
                    />
                    <input
                      aria-label={`Quantity ${index + 1}`}
                      value={item.amount}
                      onChange={e => updateIngredient(index, 'amount', e.target.value)}
                      placeholder="500"
                    />
                    <select
                      aria-label={`Unit ${index + 1}`}
                      value={item.unit}
                      onChange={e => updateIngredient(index, 'unit', e.target.value)}
                    >
                      <option>g</option>
                      <option>kg</option>
                      <option>ml</option>
                      <option>cup</option>
                      <option>tbsp</option>
                      <option>tsp</option>
                      <option>whole</option>
                    </select>
                    <button
                      type="button"
                      aria-label={`Remove ingredient ${index + 1}`}
                      onClick={() => setIngredients(v => v.filter((_, i) => i !== index))}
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
                onClick={() => setIngredients(v => [...v, { name: '', amount: '', unit: 'g' }])}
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
              <div className={errors.steps ? 'invalid-group steps-list' : 'steps-list'}>
                {steps.map((step, index) => (
                  <div className="step-row" key={index}>
                    <span>{index + 1}</span>
                    <textarea
                      aria-label={`Step ${index + 1}`}
                      rows={2}
                      value={step}
                      onChange={e =>
                        setSteps(v => v.map((s, i) => (i === index ? e.target.value : s)))
                      }
                      placeholder="Describe this step..."
                    />
                    <button
                      type="button"
                      aria-label={`Remove step ${index + 1}`}
                      onClick={() => setSteps(v => v.filter((_, i) => i !== index))}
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
              <Button kind="secondary" icon="plus" onClick={() => setSteps(v => [...v, ''])}>
                Add step
              </Button>
            </div>
          </section>
          <div className="form-footer">
            <p>
              <Icon name="check" size={17} /> Your recipe will be visible to everyone.
            </p>
            <div>
              <Button kind="text" onClick={cancel}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {existing ? 'Save changes' : 'Save recipe'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </main>
  )
}

function SignIn({ onSuccess, back }: { onSuccess: () => void; back: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setError('Enter your email and password to continue.')
      return
    }
    setLoading(true)
    window.setTimeout(onSuccess, 650)
  }
  return (
    <main className="signin-page">
      <div className="signin-art">
        <div className="signin-quote">
          <span>“</span>
          <p>Cooking is about creating something delicious for someone you love.</p>
          <small>Three Leaves Kitchen</small>
        </div>
      </div>
      <div className="signin-panel">
        <div className="signin-inner">
          <Logo onClick={back} />
          <button className="back-link" onClick={back}>
            <Icon name="back" size={18} /> Back to browsing
          </button>
          <div className="signin-copy">
            <span className="script">Welcome back</span>
            <h1>Sign in to your kitchen</h1>
            <p>
              Save favourites, share recipes, and keep all your cooking inspiration in one place.
            </p>
          </div>
          {error && (
            <div className="inline-error">
              <Icon name="alert" />
              <span>
                <b>We couldn’t sign you in</b>
                {error}
              </span>
            </div>
          )}
          <form onSubmit={submit}>
            <Field label="Email address" required>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Password" required>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </Field>
            <div className="signin-options">
              <label>
                <input type="checkbox" /> Remember me
              </label>
              <button type="button">Forgot password?</button>
            </div>
            <Button type="submit" loading={loading}>
              Sign in
            </Button>
          </form>
          <p className="signup-copy">
            New to Three Leaves? <button>Create an account</button>
          </p>
          <small className="demo-hint">Prototype tip: enter any email and password.</small>
        </div>
      </div>
    </main>
  )
}

function MyRecipes({
  recipes,
  add,
  open,
  edit,
  remove,
}: {
  recipes: Recipe[]
  add: () => void
  open: (r: Recipe) => void
  edit: (r: Recipe) => void
  remove: (r: Recipe) => void
}) {
  const mine = recipes.filter(r => r.author === 'Maya Chen')
  return (
    <main className="my-page">
      <div className="my-wrap">
        <div className="my-header">
          <div>
            <span className="script">Your kitchen</span>
            <h1>My recipes</h1>
            <p>Recipes you’ve created and shared with the community.</p>
          </div>
          <Button icon="plus" onClick={add}>
            Add recipe
          </Button>
        </div>
        <div className="collection-bar">
          <p>
            <b>{mine.length}</b> published {mine.length === 1 ? 'recipe' : 'recipes'}
          </p>
          <label>
            <Icon name="search" size={18} />
            <input placeholder="Search your recipes" aria-label="Search your recipes" />
          </label>
        </div>
        {mine.length ? (
          <div className="recipe-grid">
            {mine.map(r => (
              <RecipeCard
                key={r.id}
                recipe={r}
                open={() => open(r)}
                ownerActions={
                  <div className="owner-actions">
                    <button aria-label={`Edit ${r.title}`} onClick={() => edit(r)}>
                      <Icon name="edit" size={17} />
                    </button>
                    <button aria-label={`Delete ${r.title}`} onClick={() => remove(r)}>
                      <Icon name="trash" size={17} />
                    </button>
                  </div>
                }
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-illustration">
              <Icon name="chef" size={42} />
            </span>
            <h2>Your recipe book is waiting</h2>
            <p>Add your first recipe and share something wonderful with the community.</p>
            <Button icon="plus" onClick={add}>
              Create your first recipe
            </Button>
          </div>
        )}
      </div>
    </main>
  )
}

function ContentPage({
  kind,
  recipes,
  navigate,
  open,
  notify,
}: {
  kind: 'seasonal' | 'guides' | 'story' | 'community' | 'contact'
  recipes: Recipe[]
  navigate: (page: Page) => void
  open: (recipe: Recipe) => void
  notify: (message: string) => void
}) {
  const guides = [
    {
      number: '01',
      title: 'Build a better seasonal pantry',
      text: 'A practical guide to versatile grains, beans, spices, and preserves that make weeknight cooking easier.',
      tag: '8 min read',
    },
    {
      number: '02',
      title: 'How to balance flavour',
      text: 'Learn when a dish needs salt, acid, sweetness, richness, or a final handful of fresh herbs.',
      tag: '6 min read',
    },
    {
      number: '03',
      title: 'The gentle art of meal prep',
      text: 'Prepare useful building blocks—not identical meals—for a flexible and delicious week ahead.',
      tag: '10 min read',
    },
  ]
  if (kind === 'seasonal')
    return (
      <main className="info-page">
        <div className="info-hero">
          <span className="script">Cook with the season</span>
          <h1>Late-summer favourites</h1>
          <p>
            Sun-warmed tomatoes, ripe stone fruit, tender herbs, and relaxed recipes for long
            evenings around the table.
          </p>
        </div>
        <div className="info-body">
          <div className="info-heading">
            <div>
              <span className="eyebrow">
                <span /> Editor’s selection
              </span>
              <h2>Fresh from the market</h2>
            </div>
            <Button kind="secondary" onClick={() => navigate('browse')}>
              Browse all recipes
            </Button>
          </div>
          <div className="recipe-grid">
            {recipes.slice(0, 3).map(recipe => (
              <RecipeCard key={recipe.id} recipe={recipe} open={() => open(recipe)} />
            ))}
          </div>
          <aside className="season-note">
            <span>Seasonal note</span>
            <h2>Make the most of tomatoes</h2>
            <p>
              Keep ripe tomatoes at room temperature, season them early, and pair them with creamy
              cheese, toasted bread, or a sharp vinaigrette.
            </p>
            <Button onClick={() => open(recipes[0])}>Cook the tomato tart</Button>
          </aside>
        </div>
      </main>
    )
  if (kind === 'guides')
    return (
      <main className="info-page">
        <div className="info-hero compact">
          <span className="script">Learn with us</span>
          <h1>Cooking guides</h1>
          <p>
            Approachable techniques and useful kitchen knowledge to help you cook with more
            confidence.
          </p>
        </div>
        <div className="info-body guide-grid">
          {guides.map(guide => (
            <article className="guide-card" key={guide.number}>
              <span>{guide.number}</span>
              <small>{guide.tag}</small>
              <h2>{guide.title}</h2>
              <p>{guide.text}</p>
              <button
                onClick={() => notify(`“${guide.title}” has been added to your reading list.`)}
              >
                Save to reading list <Icon name="arrow" size={17} />
              </button>
            </article>
          ))}
        </div>
      </main>
    )
  if (kind === 'story')
    return (
      <main className="info-page">
        <div className="story-layout">
          <div className="story-image">
            <img
              src="/images/tomato-tart.png"
              alt="A seasonal tomato and burrata tart"
              onError={e => {
                if (e.currentTarget.src !== FALLBACK_TART_IMAGE)
                  e.currentTarget.src = FALLBACK_TART_IMAGE
              }}
            />
          </div>
          <div className="story-copy">
            <span className="script">Our story</span>
            <h1>Three friends. One shared table.</h1>
            <p className="lead">
              Three Leaves Kitchen began with Snezana, Madelene, and Elin—and a shared belief that
              recipes are more than instructions. They carry memories, connect generations, and give
              us a reason to gather.
            </p>
            <p>
              Each leaf in our mark represents one of us, growing from the pages of the same open
              cookbook. Together, we’re building a calm, welcoming home for everyday cooks to
              discover seasonal ideas and share the dishes that matter to them.
            </p>
            <div className="story-values">
              <div>
                <b>Seasonal</b>
                <span>Cook with what’s fresh and full of flavour.</span>
              </div>
              <div>
                <b>Generous</b>
                <span>Share knowledge and make everyone welcome.</span>
              </div>
              <div>
                <b>Simple</b>
                <span>Clear recipes for real kitchens and real life.</span>
              </div>
            </div>
            <Button onClick={() => navigate('browse')}>Explore our recipes</Button>
          </div>
        </div>
      </main>
    )
  if (kind === 'community')
    return (
      <main className="info-page">
        <div className="info-hero community-hero">
          <span className="script">Around the table</span>
          <h1>A community that cooks together</h1>
          <p>
            Share the recipes you love, learn from other home cooks, and find inspiration for your
            next meal.
          </p>
          <Button onClick={() => navigate('signin')}>Join the community</Button>
        </div>
        <div className="info-body community-stats">
          <div>
            <strong>1,200+</strong>
            <span>home cooks</span>
          </div>
          <div>
            <strong>680</strong>
            <span>shared recipes</span>
          </div>
          <div>
            <strong>42</strong>
            <span>countries represented</span>
          </div>
        </div>
        <div className="community-steps">
          <article>
            <span>
              <Icon name="user" />
            </span>
            <h2>Create your kitchen</h2>
            <p>Sign in and keep all your recipes in one beautifully organised place.</p>
          </article>
          <article>
            <span>
              <Icon name="chef" />
            </span>
            <h2>Share what you love</h2>
            <p>Add family favourites, new discoveries, and the dishes you return to often.</p>
          </article>
          <article>
            <span>
              <Icon name="check" />
            </span>
            <h2>Cook with confidence</h2>
            <p>Follow clear recipes from a thoughtful community of everyday cooks.</p>
          </article>
        </div>
      </main>
    )
  return (
    <main className="info-page">
      <div className="contact-layout">
        <div className="contact-copy">
          <span className="script">Get in touch</span>
          <h1>We’d love to hear from you.</h1>
          <p>
            Have a question, an idea, or a recipe story to share? Send us a note and our small team
            will get back to you soon.
          </p>
          <div className="contact-detail">
            <small>EMAIL US</small>
            <a href="mailto:hello@threeleaves.example">hello@threeleaves.example</a>
          </div>
          <div className="contact-detail">
            <small>RESPONSE TIME</small>
            <span>Usually within two working days</span>
          </div>
        </div>
        <form
          className="contact-form"
          onSubmit={e => {
            e.preventDefault()
            ;(e.currentTarget as HTMLFormElement).reset()
            notify('Thanks for your message. We’ll be in touch soon.')
          }}
        >
          <Field label="Your name" required>
            <input required placeholder="How should we address you?" />
          </Field>
          <Field label="Email address" required>
            <input required type="email" placeholder="you@example.com" />
          </Field>
          <Field label="What can we help with?" required>
            <div className="select-wrap">
              <select required defaultValue="">
                <option value="" disabled>
                  Choose a topic
                </option>
                <option>Recipe question</option>
                <option>Account support</option>
                <option>Partnership</option>
                <option>General feedback</option>
              </select>
              <Icon name="chevron" size={17} />
            </div>
          </Field>
          <Field label="Message" required>
            <textarea required rows={5} placeholder="Tell us a little more..." />
          </Field>
          <Button type="submit">Send message</Button>
        </form>
      </div>
    </main>
  )
}

export default function App() {
  const [page, setPage] = useState<Page>('browse')
  const [signedIn, setSignedIn] = useState(false)
 const [recipes, setRecipes] = useState<Recipe[]>([])
const [selected, setSelected] = useState<Recipe | null>(null)
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')
const [detailLoading, setDetailLoading] = useState(false)
const [detailError, setDetailError] = useState('')
  const detailRequest = useRef(0)
  const [editing, setEditing] = useState<Recipe | undefined>()
  const [menu, setMenu] = useState(false)
  const [deleting, setDeleting] = useState<Recipe | null>(null)
  const [toast, setToast] = useState('')
  const [signInTarget, setSignInTarget] = useState<Page>('form')
  const localRecipeIds = useRef(new Set<number>())
  const detailRequest = useRef(0)
  useEffect(() => {
  const loadRecipes = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await getRecipes()
      setRecipes(data)
    } catch {
      setError('Unable to load recipes. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  loadRecipes()
}, [])

  const navigate = (next: Page) => {
    if (next !== 'detail') {
      detailRequest.current++
      setDetailLoading(false)
    }
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
   const open = async (recipe: Recipe) => {
  const request = ++detailRequest.current
  setSelected(null)
  setDetailError('')
  navigate('detail')

  if (localRecipeIds.current.has(recipe.id)) {
    setSelected(recipe)
    setDetailLoading(false)
    return
  }

  setDetailLoading(true)
  try {
    const data = await getRecipe(recipe.id)
    if (request === detailRequest.current) setSelected(data)
  } catch {
    if (request === detailRequest.current) setDetailError('Unable to load this recipe. Please try again.')
  } finally {
    if (request === detailRequest.current) setDetailLoading(false)
  }
}

  const startForm = (recipe?: Recipe) => {
    if (!signedIn) {
      setSignInTarget('form')
      navigate('signin')
      return
    }
    setEditing(recipe)
    navigate('form')
  }
  const save = (recipe: Recipe) => {
    localRecipeIds.current.add(recipe.id)
    setRecipes(current =>
      current.some(r => r.id === recipe.id)
        ? current.map(r => (r.id === recipe.id ? recipe : r))
        : [recipe, ...current],
    )
    setSelected(recipe)
    setEditing(undefined)
    setToast(
      `Recipe ${recipes.some(r => r.id === recipe.id) ? 'updated' : 'published'} successfully.`,
    )
    navigate('mine')
    window.setTimeout(() => setToast(''), 4000)
  }
  const deleteRecipe = () => {
    if (!deleting) return
    localRecipeIds.current.delete(deleting.id)
    setRecipes(current => current.filter(r => r.id !== deleting.id))
    setDeleting(null)
    setToast('Recipe deleted.')
    navigate('mine')
    window.setTimeout(() => setToast(''), 4000)
  }

  return (
    <div className="app-shell">
      {page !== 'signin' && (
        <Header
          page={page}
          signedIn={signedIn}
          navigate={navigate}
          openMenu={() => setMenu(true)}
          signOut={() => {
            setSignedIn(false)
            setToast('You’ve been signed out.')
            navigate('browse')
            window.setTimeout(() => setToast(''), 3500)
          }}
        />
      )}
    {page === 'browse' && (
  loading ? (
    <main className="content-section">
      <div className="empty-state" role="status">
        <span className="spinner" />
        <h2>Loading recipes...</h2>
        <p>Fetching fresh recipes from our kitchen.</p>
      </div>
    </main>
  ) : error ? (
    <main className="content-section">
      <div className="empty-state" role="alert">
        <Icon name="alert" size={42} />
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <Button onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    </main>
  ) : (
    <Browse recipes={recipes} open={open} />
  )
)}
   {page === 'detail' && (
  detailLoading ? (
    <main className="content-section">
      <div className="empty-state" role="status">
        <span className="spinner" />
        <h2>Loading recipe...</h2>
        <p>Getting your recipe ready.</p>
      </div>
    </main>
  ) : detailError || !selected ? (
    <main className="content-section">
      <div className="empty-state" role="alert">
        <Icon name="alert" size={42} />
        <h2>Recipe unavailable</h2>
        <p>{detailError || 'Recipe not found.'}</p>
        <Button onClick={() => navigate('browse')}>
          Back to recipes
        </Button>
      </div>
    </main>
  ) : (
    <Detail
      recipe={selected}
      back={() => navigate('browse')}
      edit={() => startForm(selected)}
      remove={() => setDeleting(selected)}
      canManage={signedIn && selected.author === 'Maya Chen'}
      canViewFull={signedIn}
      signIn={() => {
        setSignInTarget('detail')
        navigate('signin')
      }}
    />
  )
)}
      {page === 'signin' && (
        <SignIn
          back={() => {
            setSignInTarget('form')
            navigate('browse')
          }}
          onSuccess={() => {
            setSignedIn(true)
            setEditing(undefined)
            navigate(signInTarget)
            setSignInTarget('form')
            setToast(
              signInTarget === 'detail'
                ? 'Signed in successfully. The full recipe is now available.'
                : 'Signed in successfully.',
            )
            window.setTimeout(() => setToast(''), 3500)
          }}
        />
      )}
      {page === 'form' && (
        <RecipeForm
          existing={editing}
          cancel={() => navigate(editing ? 'detail' : 'mine')}
          save={save}
        />
      )}
      {page === 'mine' && (
        <MyRecipes
          recipes={recipes}
          add={() => startForm()}
          open={open}
          edit={r => startForm(r)}
          remove={setDeleting}
        />
      )}
      {(['seasonal', 'guides', 'story', 'community', 'contact'] as Page[]).includes(page) && (
        <ContentPage
          kind={page as 'seasonal' | 'guides' | 'story' | 'community' | 'contact'}
          recipes={recipes}
          navigate={navigate}
          open={open}
          notify={message => {
            setToast(message)
            window.setTimeout(() => setToast(''), 4000)
          }}
        />
      )}
      {page !== 'signin' && <Footer navigate={navigate} />}
      {menu && (
        <MobileMenu
          signedIn={signedIn}
          close={() => setMenu(false)}
          navigate={navigate}
          signOut={() => {
            setSignedIn(false)
            navigate('browse')
          }}
        />
      )}
      {deleting && (
        <DeleteDialog recipe={deleting} cancel={() => setDeleting(null)} confirm={deleteRecipe} />
      )}
      {toast && (
        <div className="toast" role="status">
          <span>
            <Icon name="check" size={18} />
          </span>
          {toast}
          <button onClick={() => setToast('')} aria-label="Dismiss notification">
            <Icon name="close" size={17} />
          </button>
        </div>
      )}
    </div>
  )
}