# mvp-template

A starting point for MVPs: Next.js (App Router), TypeScript, Postgres 18, Zod 4 and Vitest.

## Start a project

```bash
nvm install              # or: mise use node@26
npm install --global corepack && corepack enable
yarn install
yarn project:init my-shop 5441   # name and database port
yarn install                     # writes the new name to yarn.lock
yarn dev
```

Requires Docker. The app runs at http://localhost:3000.

## Commands

| Command                  | What it does                                       |
| ------------------------ | -------------------------------------------------- |
| `yarn dev`               | Starts the database, runs migrations and Next      |
| `yarn test`              | Unit and integration (`_test` database, port 3001) |
| `yarn test:unit`         | Only what needs no services                        |
| `yarn migrations:create` | Creates a TypeScript migration                     |
| `yarn migrations:deploy` | Applies migrations using `DATABASE_URL`            |
| `yarn pgadmin:up`        | pgAdmin at http://localhost:5050                   |

## Architecture

Dependencies flow one way, enforced by ESLint: `app → routes → models → infra`.

| Folder       | Responsibility                                    |
| ------------ | ------------------------------------------------- |
| `app/`       | Pages and route wiring                            |
| `routes/`    | HTTP: body, params and status                     |
| `models/`    | Rules, schemas and SQL                            |
| `infra/`     | Database, env, logging, validation and migrations |
| `interface/` | Components and styles                             |

## Language

Code and technical docs are in English. Use-case documentation goes in `docs/use-cases/`, in
Brazilian Portuguese.

## Deploy

Run `yarn migrations:deploy` with the production `DATABASE_URL` before releasing the new version.
There is no migrations endpoint and no authentication: the sample API is open.

## Remove the sample

Delete `app/api/v1/notes/`, `routes/note*-route.ts`, `models/notes.ts`, the `create-notes` migration
and the notes tests. The transaction test in `tests/integration/database.test.ts` uses that table.
