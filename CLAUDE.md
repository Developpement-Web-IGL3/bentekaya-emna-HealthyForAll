# Healthy for All

Therapeutic meal delivery app (Tunisia). UI copy is in **French**.

This is an **individual university project** (module "Développement Angular"). The course requirements below are mandatory and are graded; when a choice conflicts with them, the requirements win. The full execution plan is in [docs/plan-execution.md](docs/plan-execution.md).

## Product

People on a strict diet (diabetes, heart disease, hypertension, kidney disease, pregnancy, post-partum, etc.) order their food **once a week, according to their budget**:

1. Choose their diet profile.
2. Choose a weekly budget.
3. Compose their week: for each day, pick meals for each slot (breakfast, lunch, dinner, snack) from a catalogue filtered to their diet.
4. The composition must meet both their dietary requirements and their budget before they can order.
5. The week's meals are delivered.

Diet rules and budget checks are core business logic: they live in services (and the API), never in components.

## Course requirements (from the énoncé, all mandatory unless marked bonus)

### Angular
- [ ] Reusable components communicating with `@Input` / `@Output`
- [ ] Structural directives (`*ngIf`, `*ngFor`, see template rules) **and at least one custom pipe**
- [ ] Business logic and data access in services, via dependency injection
- [ ] Routing with navigation **and route parameters** (e.g. `/plats/:id`)
- [ ] Reactive forms with validation, **including a custom validator**
- [ ] `HttpClient` consuming our own REST API with **full CRUD**
- [ ] State management with services **and Signals**
- [ ] Unit tests for **at least one service and one component**
- [ ] Bonus: guards (auth / roles)
- [ ] Bonus: interceptors (add token, central error handling)

### REST API
- [ ] Our own API, documented with OpenAPI, Swagger UI served at `/swagger` (or `/api-docs`)
- [ ] Every endpoint documented: description, parameters, request body, response codes
- [ ] At least **2 entities with full CRUD**
- [ ] Swagger UI screenshot in the root `README.md`

### Docker
- [ ] Whole project starts with **one command**: `docker compose up --build`
- [ ] `frontend/Dockerfile`: multi-stage, Node build then Nginx
- [ ] `backend/Dockerfile`
- [ ] `docker-compose.yml` orchestrating frontend, API and database
- [ ] `.dockerignore` files
- [ ] `.env.example` committed; **no secrets in the repo** (`.env` is git-ignored)
- [ ] README lists prerequisites, the launch command and access URLs

### GitHub
- [ ] Repo inside the course organisation `Angluar-ICE4`, named `nom-prenom-projet-angular` (target: `ben-tekaya-emna-healthy-for-all`, to confirm). Teacher added as collaborator.
- [ ] GitHub Project "Suivi du projet - Healthy for All" with columns 📌 Backlog, 📝 À faire, 🔄 En cours, 👀 En revue, ✅ Terminé
- [ ] Every task is an Issue (assignee, description, due date, status)
- [ ] One branch per feature, merged through Pull Requests
- [ ] Regular commits with clear messages, spread over the semester (no big last-minute commit)

### Deliverables
- [ ] Complete, up-to-date repo · app running with `docker compose up --build` · PDF report · presentation · individual defence with demo

## Repository layout (required by the course, in place since 2026-12-02)

```
healthy-for-all/                 (repo root)
├── README.md
├── docker-compose.yml
├── .env.example
├── frontend/      Angular app + Dockerfile + nginx.conf + .dockerignore
├── backend/       REST API + Dockerfile + .dockerignore
├── docs/          plan, specs, mockups, Swagger screenshot
├── rapport/       PDF report
└── presentation/  slides
```

- Angular files (`package.json`, `angular.json`, `src/`…) live in `frontend/`. Paths in the Angular sections below are relative to `frontend/`.
- Repo-wide config stays at the root: `.gitignore`, `.editorconfig`, `.vscode/` (tasks run with `"path": "frontend"`), `CLAUDE.md`, `README.md`.
- `.claude/launch.json` (preview servers) is committed, but its `dist-static` entry points to a machine-specific temp script; don't rely on it elsewhere.

## Backend (decided 2026-12-02: FastAPI)

Stack: **Python 3.12, FastAPI, SQLModel** (ORM + Pydantic models), **Alembic** (migrations), **PostgreSQL 16**, PyJWT (tokens), pwdlib with Argon2 (password hashing), pytest. Served by `uvicorn` on port 5000 in its container.

```
backend/
  app/
    main.py        FastAPI app: docs_url="/swagger", CORS, routers mounted under /api
    config.py      settings read from environment variables (pydantic-settings)
    database.py    engine + session dependency
    security.py    JWT creation/verification, password hashing, role dependencies
    models/        SQLModel tables (database): plat.py, commande.py, utilisateur.py
    schemas/       Pydantic request/response models: PlatCreate, PlatUpdate, PlatOut…
    routers/       one router per resource: plats.py, commandes.py, auth.py, regimes.py
    services/      business logic (budget and diet-rule checks), no HTTP code here
  alembic/         migrations
  seed.py          demo data (Tunisian dishes, an admin and a client account)
  tests/           pytest
  requirements.txt · Dockerfile · .dockerignore
```

Rules:
- Every endpoint is fully documented for Swagger: `summary`, docstring description, `Path`/`Query` parameter descriptions, `response_model`, `status_code`, and `responses={...}` for each error code it can return (400, 401, 403, 404, 422).
- Routers stay thin: they validate input via schemas, call a service, return a schema. Never return a database model directly.
- Business rules (budget, diet, draft-only edits) are enforced in `services/` on the server, even though the frontend checks them too.
- Field names in French, matching the Angular models (`nom`, `prix`, `creneaux`…), in snake_case on the API.
- Secrets (`DATABASE_URL`, `JWT_SECRET`) come from environment variables only; defaults for local Docker go in `.env.example`.

## Commands (Angular app, run from `frontend/`)

- `npm start`: dev server on http://localhost:4200
- `npm run build`: production build (fails if a component stylesheet is over 8 kB, warns over 4 kB)
- `npm test`: unit tests (Vitest)
- Locally, Windows Smart App Control blocks Rollup's native binary, so `ng serve` and `ng test` fail on this machine; `ng build` works. Run dev server and tests through Docker, or allow the file in Windows Security.

## Angular folder structure (required)

Flat, by kind. Do **not** use `core/`, `shared/` or `features/` folders.

```
src/app/
  components/    one folder per component: <name>/<name>.component.{ts,html,scss,spec.ts}
  models/        interfaces and types: <name>.model.ts
  services/      injectable services: <name>.service.ts (+ .spec.ts)
  pipes/         custom pipes: <name>.pipe.ts
  validators/    custom form validators: <name>.validator.ts
  guards/        route guards: <name>.guard.ts
  interceptors/  HTTP interceptors: <name>.interceptor.ts
  app.ts / app.html / app.routes.ts / app.config.ts
```

- Pages (routed components such as `home`) also live in `components/`.
- Class names carry the suffix: `HeaderComponent`, `RegimeService`, `PrixPipe`. Model files hold interfaces only (plus small constant maps tied to them).
- Data comes from services. Once the API exists, services call it with `HttpClient`; the API base URL comes from environment config, never hard-coded in a service.
- Shared state (selected profile, budget, weekly plan, logged-in user) lives in services as **Signals** (`signal`, `computed`); components read them, never duplicate them.
- Child components receive data with `@Input` and report user actions with `@Output`; only pages talk to services.

## Template rules (required)

- Use the structural directives `*ngIf` and `*ngFor` (import `NgIf` / `NgFor` from `@angular/common` in the component's `imports`). The course accepts either syntax; this project uses these.
- Do **not** use the built-in control flow blocks `@if`, `@for`, `@switch`.
- Add `trackBy` to `*ngFor` on lists that get re-filtered.
- Read signals in templates by calling them: `*ngIf="plan()"`.

## Styling

- Design tokens (colours, radii, fonts) and shared primitives (`.container`, `.section`, `.btn*`, `.chip`, `.eyebrow`) live in `src/styles.scss`. Reuse them instead of redefining per component.
- Fonts: Bricolage Grotesque (headings), Inter (body), loaded from Google Fonts in `src/index.html`.
- Every layout must work down to 375 px wide.

## Accessibility (required)

- Text contrast at least 4.5:1 against its background. Check new colour tokens before adding them (`--ink-muted` was darkened to `#636e67` for this).
- No text smaller than 12px (`0.75rem`); descriptions and body copy at least 14px (`0.875rem`).
- Tap targets at least 44×44px on touch screens (`.btn` and `.chip` get `min-height: 44px` under `@media (pointer: coarse)`).
- Toggle chips (filters, profile picker) are `<button>`s with `aria-pressed`, inside a `role="group"` with an `aria-label`. Don't use `role="tab"` / `role="radio"` without the matching keyboard handling.
- Icon-only buttons need an `aria-label` that reflects their state (e.g. "Ouvrir le menu" / "Fermer le menu").
- Form fields have visible labels; validation errors appear next to the field.
- Keep `prefers-reduced-motion` support and visible focus outlines.

## Git workflow (required by the course)

- Never commit directly to `main`/`master`: one branch per feature (`feature/catalogue-plats`, `feature/auth`, `fix/...`), merged by Pull Request.
- Small, regular commits with clear messages. Each PR closes its Issue (`Closes #12`).
- Never commit `.env`, secrets, `node_modules/`, `dist/`.

## Academic integrity

- The student must be able to explain and justify every line at the defence. When writing code, Claude explains the choices made (why this pattern, what the alternative was) so they can be justified.
- External sources, libraries and AI assistance are cited in the README "Sources" section.

## Placeholders still to fill

`[PRIX]`, `[VOTRE ZONE]`, `[JOURS / CRÉNEAUX]`, `[ADRESSE]`, `[TÉLÉPHONE]`, `[EMAIL]` in `services/content.service.ts`, the hero and the footer.

## Working rules for Claude

- Keep this file updated with every alteration or decision agreed in conversation, and tick the requirement checkboxes as they are completed.
- Log each skill actually used in the "Skills used" section below (skill, date, what it was used for).

## Skills used

| Date | Skill | Used for |
|------|-------|----------|
| 2026-11-30 | `docker-skills:docker-build-strategies` | Planning the Dockerfile (multi-stage Node build + non-root nginx), `.dockerignore` and Compose setup. Not written yet. |
| 2026-12-02 | `ui-ux-pro-max:ui-ux-pro-max` | Accessibility review of the homepage (contrast, text size, touch targets, ARIA). Its search tool and data files are missing from the install, so only its built-in priority rules were applied. |
