# Recipe Book

A group full-stack project for creating, organizing, and finding recipes. The project idea is the recipe book from the course brief. The MVP stays focused: recipes, ingredients, categories, and a clear search experience.

## Group

- Madde
- Elin
- Snezana

## Planned MVP

- Visitors can browse recipes and search by title, ingredient, or category.
- Create, view, edit, and delete recipes.
- Add ingredients with a quantity and unit to each recipe.
- Organize recipes by category and show preparation/cooking time and servings.
- Use Firebase Email/Password Authentication. Signed-in users can create, edit, and delete their own recipes.
- Validate API input and show helpful loading, empty, and error states.

The group has chosen the recipe-book idea, Firebase Authentication, and the initial recipe data model in [docs/DATA-MODEL.md](docs/DATA-MODEL.md). Optional features come after the required app works.

## Course stack

- Backend: Node.js, Express, TypeScript, Sequelize, Zod
- Database: PostgreSQL
- Frontend: React, Vite, TypeScript, Axios
- Authentication: Firebase Authentication (web SDK in the frontend, Firebase Admin SDK in the API)
- Tests: Vitest, Supertest, and Playwright as a stretch goal
- Containers: Docker and Docker Compose
- Teamwork: Git, GitHub Issues, and GitHub Projects

## Why we chose these additional libraries

- **Firebase (`firebase` and `firebase-admin`)**: The frontend will use Firebase for sign-in, and the backend will use Firebase Admin to verify users’ sign-in tokens.
- **Tailwind CSS (`tailwindcss` and `@tailwindcss/vite`)**: The existing frontend uses Tailwind to style the pages and match our Figma design.
- **CORS (`cors`)**: It lets the Vite frontend call the API while they run on different local ports.
- **tsx**: It runs the TypeScript backend directly during development and restarts it when files change.

## Repository layout

```text
src/                Existing React + Vite frontend
backend/            Express API, Sequelize models, and database connection
docs/               project plan and data model
.github/            issue templates, pull request template, and CI
docker-compose.yml  PostgreSQL, API, and frontend services
```

## Getting started

Requirements: Docker Desktop with Docker Compose, or Node.js 24+ and PostgreSQL.

1. Copy `.env.example` to `.env` and `backend/.env.example` to `backend/.env`.
2. Create a Firebase project, register a web app, and enable Email/Password under Authentication sign-in providers. Add the web app values to the root `.env`.
3. Generate a Firebase service account key for local API development. Put its JSON contents on one line in `FIREBASE_SERVICE_ACCOUNT_JSON` in `backend/.env`. Keep this secret private; never commit it.
4. Install dependencies in the frontend root and backend:

   ```bash
   npm install
   cd backend
   npm install
   cd ..
   ```

5. Start the application and database:

   ```bash
   docker compose up --build
   ```

6. Open the frontend at <http://localhost:5173> and the API at <http://localhost:3000>.
7. Check the API health endpoint at <http://localhost:3000/api/health>.
8. The protected `GET /api/me` endpoint accepts `Authorization: Bearer <Firebase ID token>` and returns the verified user's UID and email.

For local development without Docker, start PostgreSQL and the backend with `cd backend; npm run dev`. In a second terminal at the repository root, run `npm run dev` for Vite.

## Scripts

Frontend (repository root):

- `npm run dev` — start Vite
- `npm run build` — typecheck and build the frontend
- `npm test` — run backend unit and API tests through the root command (tests still need to be added)

Backend (`cd backend`):

- `npm run dev` — start the API in watch mode
- `npm run typecheck` — check TypeScript types
- `npm test` — run the backend test suite (to be added with the first feature)

## Team workflow

- Create a GitHub Issue for each small feature (aim for 1–2 days of work).
- Use a branch per issue, for example `feature/12-recipe-list`.
- Open a pull request, link the issue, and ask another group member to review it.
- Keep `.env` files and Firebase credentials out of Git; use `.env.example` for variable names only.
- Each person should make their own commits and be able to explain the code they contributed.

See [docs/PROJECT-PLAN.md](docs/PROJECT-PLAN.md) and [docs/DATA-MODEL.md](docs/DATA-MODEL.md).
