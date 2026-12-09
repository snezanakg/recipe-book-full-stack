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
## Docker commands

Start all services in the background:

```bash
docker compose up -d --build
```

Check container status and health:

```bash
docker compose ps
```

View container logs:

```bash
docker compose logs -f
```

Stop the application:

```bash
docker compose down
```

PostgreSQL data is preserved in a named Docker volume.

The backend waits for PostgreSQL to become healthy before starting.
The frontend waits for the backend API health check to pass.

Keep environment files and Firebase credentials private.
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

## Running API tests 
Start the database:
``` bash 
docker compose up -d database
```

Create a separate test database (only needed once)

``` bash 
docker compose exec database createdb -U recipe_user recipe_book_test 
```
Make sure TEST_DATABASE_URL from backend/.env.example is also set in backend/.env

Run the tests;
``` bash docker compose run --rm -e NODE_ENV=test backend npm test
 ```

The tests use a separate database to avoid affecting the development database. 

## Seed development recipes

To populate the database with six starter recipes, start the Docker services:

```bash
docker compose up -d --build
```

Run the development seed script:

```bash
docker compose exec -e NODE_ENV=development backend npx tsx src/models/seedRecipes.ts
```

The seed script:
- Creates starter recipes, authors and required categories.
- Preserves the original recipe images, ingredients and instructions.
- Skips recipes that already exist.
- Runs only in development mode.
- Does not delete or overwrite existing recipes.
