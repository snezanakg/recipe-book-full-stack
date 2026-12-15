import { ReactNode, useState } from "react";
import { FALLBACK_TART_IMAGE, safeImageSource } from "./recipes";
import { Page, Recipe } from "./types";
import { deleteRecipeApi, extractApiErrorMessage } from "./api/recipesApi";

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    back: (
      <>
        <path d="M19 12H5" />
        <path d="m10 17-5-5 5-5" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    plus: <path d="M12 5v14M5 12h14" />,
    trash: (
      <path d="M5 7h14M9 7V4h6v3M8 10v8M12 10v8M16 10v8M6 7l1 14h10l1-14" />
    ),
    edit: <path d="m14 5 5 5M4 20l4-1 10-10-4-4L4 15v5Z" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c.7-4 3.4-6 8-6s7.3 2 8 6" />
      </>
    ),
    chef: (
      <>
        <path d="M7 10a4 4 0 0 1 1-7 4 4 0 0 1 8 0 4 4 0 0 1 1 7v3H7v-3Z" />
        <path d="M7 13h10v5H7zM9 21h6" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    alert: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v6M12 17h.01" />
      </>
    ),
    chevron: <path d="m7 10 5 5 5-5" />,
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

export function Logo({ onClick }: { onClick: () => void }) {
  return (
    <button
      className="logo"
      onClick={onClick}
      aria-label="Three Leaves Kitchen home"
    >
      <svg className="logo-mark" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="24" fill="currentColor" />
        <path
          className="book-page"
          d="M8.5 28.2c5.8-1.5 10.7-.2 15.5 4.2 4.8-4.4 9.7-5.7 15.5-4.2v9.1c-5.7-1.2-10.7.1-15.5 4.1-4.8-4-9.8-5.3-15.5-4.1v-9.1Z"
        />
        <path
          className="book-line"
          d="M24 32.4v9M11.8 31.1c4.3-.5 8 .7 12.2 4M36.2 31.1c-4.3-.5-8 .7-12.2 4"
        />
        <path
          className="stem stem-left"
          d="M23.2 32.1c-4.9-5.1-6.5-10.3-5.1-15.6"
        />
        <path
          className="stem stem-middle"
          d="M24 32.2c.2-7.6.5-13.6 2.2-19.3"
        />
        <path
          className="stem stem-right"
          d="M24.8 32c4.1-4.6 6.2-9.4 6.3-14.6"
        />
        <path
          className="logo-leaf leaf-s"
          d="M17.8 20.2c-4.5-.5-6.8-2.6-6.9-6.2 4.4-.2 7 1.8 7.8 6l-.9.2Z"
        />
        <path
          className="logo-leaf leaf-m"
          d="M25.4 16.6c-3.1-3.2-3-6.4.2-9.4 3.1 3.2 3 6.3-.2 9.4Z"
        />
        <path
          className="logo-leaf leaf-e"
          d="M30.5 21.3c.8-4.3 3.4-6.4 7.8-6.2-.2 3.7-2.5 5.8-7 6.4l-.8-.2Z"
        />
      </svg>
      <span>
        <strong>Three Leaves</strong>
        <small>SNEZANA · MADELENE · ELIN</small>
      </span>
    </button>
  );
}

export function Button({
  children,
  kind = "primary",
  icon,
  onClick,
  type = "button",
  disabled = false,
  loading = false,
}: {
  children: ReactNode;
  kind?: "primary" | "secondary" | "text" | "danger";
  icon?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <button
      type={type}
      className={`btn btn-${kind}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <span className="spinner" />
      ) : icon ? (
        <Icon name={icon} size={18} />
      ) : null}
      {children}
    </button>
  );
}

export function Field({
  label,
  required,
  error,
  help,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  help?: string;
  children: ReactNode;
}) {
  return (
    <label className={`field ${error ? "field-error" : ""}`}>
      <span>
        {label}
        {required && <i> Required</i>}
      </span>
      {children}
      {error ? (
        <small>
          <Icon name="alert" size={15} />
          {error}
        </small>
      ) : help ? (
        <small>{help}</small>
      ) : null}
    </label>
  );
}

export function Header({
  page,
  signedIn,
  displayName,
  email,
  navigate,
  openMenu,
  signOut,
}: {
  page: Page;
  signedIn: boolean;
  displayName?: string | null;
  email?: string | null;
  navigate: (p: Page) => void;
  openMenu: () => void;
  signOut: () => void;
}) {
  const [accountOpen, setAccountOpen] = useState(false);

  const accountName = displayName?.trim() || email?.split("@")[0] || "User";
  const firstName = accountName.split(/\s+/)[0];
  const initials = accountName
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join("");
  return (
    <header className="site-header">
      <div className="header-inner">
        <Logo onClick={() => navigate("browse")} />
        <nav className="desktop-nav" aria-label="Main navigation">
          <button
            className={page === "browse" || page === "detail" ? "active" : ""}
            onClick={() => navigate("browse")}
          >
            Browse Recipes
          </button>
          <button
            className={page === "mine" ? "active" : ""}
           onClick={() => navigate("mine")}
          >
            My Recipes
          </button>
          <button
            className={page === "form" ? "active" : ""}
            onClick={() => navigate("form")}
          >
            Add Recipe
          </button>
        </nav>
        <div className="header-action">
          {signedIn ? (
            <div className="account-menu">
              <button
                className="account-pill"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                onClick={() => setAccountOpen((open) => !open)}
              >
                <span>{initials}</span>
                <b>{firstName}</b>
                <Icon name="chevron" size={16} />
              </button>
              {accountOpen && (
                <div className="account-dropdown" role="menu">
                  <div className="account-summary">
                    <span>{initials}</span>
                    <div>
                      <b>{accountName}</b>
                      <small>{email}</small>
                    </div>
                  </div>
                  <button
                    role="menuitem"
                    onClick={() => {
                      navigate("mine");
                      setAccountOpen(false);
                    }}
                  >
                    <Icon name="chef" size={17} /> My recipes
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => {
                      navigate("form");
                      setAccountOpen(false);
                    }}
                  >
                    <Icon name="plus" size={17} /> Add recipe
                  </button>
                  <button
                    className="signout-item"
                    role="menuitem"
                    onClick={() => {
                      signOut();
                      setAccountOpen(false);
                    }}
                  >
                    <Icon name="back" size={17} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Button kind="secondary" onClick={() => navigate("signin")}>
              Sign in
            </Button>
          )}
        </div>
        <button
          className="menu-button"
          aria-label="Open menu"
          onClick={openMenu}
        >
          <Icon name="menu" size={25} />
        </button>
      </div>
    </header>
  );
}

export function MobileMenu({
  signedIn,
  displayName,
  email,
  close,
  navigate,
  signOut,
}: {
  signedIn: boolean;
  displayName?: string | null;
  email?: string | null;
  close: () => void;
  navigate: (p: Page) => void;
  signOut: () => void;
}) {
  const accountName = displayName?.trim() || email?.split("@")[0] || "User";
  const initials = accountName
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join("");
  const go = (p: Page) => {
    navigate(p);
    close();
  };
  return (
    <div className="menu-layer">
      <button
        className="menu-backdrop"
        aria-label="Close menu"
        onClick={close}
      />
      <aside className="mobile-drawer" aria-label="Mobile navigation">
        <div className="drawer-top">
          <Logo onClick={() => go("browse")} />
          <button
            className="icon-button"
            aria-label="Close menu"
            onClick={close}
          >
            <Icon name="close" />
          </button>
        </div>
        {signedIn && (
          <div className="drawer-user">
            <span>{initials}</span>
            <div>
              <b>{accountName}</b>
              <small>{email}</small>
            </div>
          </div>
        )}
        <nav>
          <button onClick={() => go("browse")}>
            Browse Recipes <Icon name="arrow" />
          </button>
          <button onClick={() => go("mine")}>
            My Recipes <Icon name="arrow" />
          </button>
          <button onClick={() => go("form")}>
            Add Recipe <Icon name="arrow" />
          </button>
        </nav>
        <div className="drawer-foot">
          {signedIn ? (
            <Button
              kind="secondary"
              onClick={() => {
                signOut();
                close();
              }}
            >
              Sign out
            </Button>
          ) : (
            <Button onClick={() => go("signin")}>Sign in</Button>
          )}
          <p>Good food, thoughtfully shared.</p>
        </div>
      </aside>
    </div>
  );
}

export function RecipeCard({
  recipe,
  open,
  ownerActions,
}: {
  recipe: Recipe;
  open: () => void;
  ownerActions?: ReactNode;
}) {
  return (
    <article className="recipe-card">
      <button
        className="card-image"
        onClick={open}
        aria-label={`View ${recipe.title}`}
      >
        <img
          src={safeImageSource(recipe.image)}
          alt=""
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_TART_IMAGE)
              e.currentTarget.src = FALLBACK_TART_IMAGE;
          }}
        />
        <span>{recipe.category}</span>
      </button>
      <div className="card-body">
        <div className="card-meta">
          <span>
            <Icon name="clock" size={16} /> {recipe.time} min
          </span>
          <span>{recipe.difficulty}</span>
        </div>
        <h3>
          <button onClick={open}>{recipe.title}</button>
        </h3>
        <p>{recipe.description}</p>
        <div className="card-foot">
          <button className="view-link" onClick={open}>
            View recipe <Icon name="arrow" size={17} />
          </button>
          {ownerActions}
        </div>
      </div>
    </article>
  );
}

export function DeleteDialog({
  recipe,
  cancel,
  onDeleted,
}: {
  recipe: Recipe;
  cancel: () => void;
  onDeleted: (recipeId: number) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setLoading(true);
    setError("");
    try {
      await deleteRecipeApi(recipe.id);
      onDeleted(recipe.id);
    } catch (err) {
      setError(
        extractApiErrorMessage(
          err,
          "Could not delete the recipe. Please try again.",
        ),
      );
      setLoading(false);
    }
  };

  return (
    <div className="dialog-layer" role="presentation">
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
      >
        <span className="danger-icon">
          <Icon name="trash" size={24} />
        </span>
        <h2 id="delete-title">Delete this recipe?</h2>
        <p>
          “{recipe.title}” will be permanently deleted. This action can’t be
          undone.
        </p>
        {error && (
          <div className="inline-error" role="alert">
            <Icon name="alert" />
            <span>
              <b>Failed to delete recipe</b>
              {error}
            </span>
          </div>
        )}
        <div>
          <Button kind="secondary" onClick={cancel} disabled={loading}>
            Cancel
          </Button>
          <Button kind="danger" loading={loading} onClick={handleDelete}>
            Delete recipe
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Footer({ navigate }: { navigate: (page: Page) => void }) {
  return (
    <footer>
      <div>
        <Logo onClick={() => navigate("browse")} />
        <p>Three friends, one cookbook, and recipes made to be shared.</p>
      </div>
      <div>
        <b>Explore</b>
        <button onClick={() => navigate("browse")}>Browse recipes</button>
        <button onClick={() => navigate("seasonal")}>Seasonal picks</button>
        <button onClick={() => navigate("guides")}>Cooking guides</button>
      </div>
      <div>
        <b>About</b>
        <button onClick={() => navigate("story")}>Our story</button>
        <button onClick={() => navigate("community")}>Community</button>
        <button onClick={() => navigate("contact")}>Get in touch</button>
      </div>
      <small>© 2025 Three Leaves Kitchen · Snezana, Madelene & Elin</small>
    </footer>
  );
}
