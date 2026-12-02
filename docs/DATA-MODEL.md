# MVP data model

The API uses three Sequelize models: `User`, `Recipe`, and `Category`. Firebase Authentication handles sign-in. The API stores Firebase's UID on the matching user record and uses that record as the recipe owner.

```mermaid
erDiagram
    USER ||--o{ RECIPE : owns
    CATEGORY ||--o{ RECIPE : groups

    USER {
      integer id PK
      string firebaseUid UK
      string email
      string displayName
    }
    CATEGORY {
      integer id PK
      string name UK
    }
    RECIPE {
      integer id PK
      integer ownerId FK
      integer categoryId FK
      string title
      text description
      integer time
      string difficulty
      text image
      jsonb ingredients
      jsonb steps
      integer servings
    }
```

## Relationships

- One user can own many recipes. Each recipe has one owner.
- One category can contain many recipes. Each recipe belongs to one category.
- The frontend expects a recipe's `category` and `author` as display names. The API can load those through the category and user relationships when returning recipe data.
- Recipe `ingredients` are JSON objects with `name`, `amount`, and `unit`, matching `src/types.ts`.
- Recipe `steps` are an ordered list of instruction strings, matching the frontend.
- `servings` is nullable until the frontend includes it in the submitted recipe object. The form currently collects a value but does not save it to the shared `Recipe` type yet.

## Example ingredient data

```json
[
  { "name": "flour", "amount": "250", "unit": "g" },
  { "name": "milk", "amount": "2", "unit": "dl" }
]
```

This gives the project three models and two relationships, meeting the course requirement while retaining the current frontend recipe format.
