# Healthy for All

Therapeutic meal delivery app (Tunisia). UI copy is in **French**.

This is an **individual university project** (module "Développement Angular"). The course requirements below are mandatory and are graded; when a choice conflicts with them, the requirements win. The full execution plan is in [docs/plan-execution.md](docs/plan-execution.md). Current state, open questions and next steps are in [HANDOFF.md](HANDOFF.md); keep it updated at the end of each work session.

## Product

People on a strict diet (diabetes type 1 or 2, pregnancy, post-partum, menopause) order their food **once a week, according to their budget**:

1. Choose their diet profile.
2. Choose a weekly budget.
3. Compose their week: for each day, pick meals for each slot (breakfast, lunch, dinner, snack) from a catalogue filtered to their diet.
4. The composition must meet both their dietary requirements and their budget before they can order.
5. The week's meals are delivered.

Diet rules and budget checks are core business logic: they live in services (and the API), never in components.

### Meal catalogue (decided 2026-12-02)

- **Only 5 diets are offered** (decided 2026-12-02): `diabete-type-1`, `diabete-type-2` (category "Maladies chroniques"), `grossesse`, `post-partum`, `menopause` (category "Femme & maternité"). Cardiaque, hypertension, rénal, cancer, déglutition, FODMAP and allaitement were removed from `RegimeService`, along with the "Accompagnement" category; the homepage copy mentions only the 5 diets. Diabetes is split into **type 1** (carbs counted for insulin, shown as "portions de glucides", 1 portion = 10 g) and **type 2** (fewer carbs and calories, low GI). A diet saved in the browser that no longer exists is ignored.
- 52 dishes (12 breakfasts, 14 lunches, 13 dinners, 13 snacks), each with a `cuisine` label, ingredients, macros, micros, glycaemic index, allergens, price (TND) and the diets it suits. Values are dietitian-style estimates for the demo, not lab analyses.
- The menu is **not only Tunisian** (decided 2026-12-02): Tunisian dishes sit next to protein bowls, Mediterranean/Lebanese/Greek plates (chich taouk, falafels au four, souvlaki), Italian, Asian, Mexican, Indian and French dishes. Snacks include **low-GI sweets** (cuisine "Douceur IG bas": brownie, cheesecake, cookies, energy balls, mousse), made with almond/oat/bean bases and sweetened with erythritol or a single date. Homepage copy (hero, "Une cuisine variée" value, step 3, meta description) was reworded to match: never present the menu as Tunisian-only.
- Until the API exists the data is a static file, `frontend/public/data/plats.json`, loaded by `PlatService` with `HttpClient`. Switching to the API only changes the URL in the service. `backend/seed.py` should reuse this file.
- Routes: `/plats` (pick a diet, then meals grouped by slot; the diet is kept in `RegimeService.selected` and mirrored in `?regime=`), `/plats/:slug` (meal detail, URL uses the slug, not the id).
### Client space and weekly order (decided 2026-12-02)

- No login yet: one anonymous client per browser. Profile, diet and orders are stored in `localStorage` through `StockageService` (keys `hfa.profil`, `hfa.regime`, `hfa.commandes`). When the API and auth exist, `CommandeService`/`ProfilService` switch to `HttpClient`; components stay the same.
- `/espace`: reactive form (diet `<select>`, weekly budget 20–1500 DT with the custom `budgetValidator`, allergens as checkboxes from the fixed list `ALLERGENES` in `profil.model.ts`) + the list of orders.
- Meals containing an excluded allergen are hidden everywhere (catalogue shows how many are hidden; detail page warns).
- `/composer` (guarded by `profilCompletGuard`) and `/commandes/:id/modifier` use the same `ComposerComponent`. The client picks a day, then adds meals per slot; **no limit per slot** (two lunches the same day is fine), the same meal twice becomes quantity 2. The only cap is the budget: a meal that doesn't fit is disabled.
- Rules live in `PlanSemaineService` (`erreurs` computed): at least one meal, total ≤ budget, every meal fits the diet and has no excluded allergen. Prices are summed in millimes (integers). An existing order that conflicts with a newly excluded allergen can't be saved until fixed.
- Orders (`Commande`): statuses `validee` → (`livree` later, by the back office) or `annulee`. Only `validee` orders can be changed or cancelled; only `annulee` orders can be deleted. This replaces the plan's "draft-only edits": the client can change a placed order until delivery. The week ordered is next Monday to Sunday.
- `/commandes/:id`: read-only view (per day: meals, quantities, prices, kcal and carbs).
- Meals can be added to the week from three places: the composer, the catalogue cards and the meal page. Catalogue and meal page open the `ajout-semaine` dialog (native `<dialog>`, pick the day, and the slot if the dish has several). All three call `PlanSemaineService.ajouter()`, which returns `{ ok }` or `{ ok: false, raison }` and is the single place the rules are checked. The result shows in the `toast` component with a "Voir ma semaine" link.
- The week in progress is saved in `localStorage` (`hfa.brouillon`), so it survives navigation and reloads. A saved copy of an order that can no longer change is dropped on load.
- Composer meal names link to the meal page with `?depuis=composer&jour=N&creneau=X`: the meal page then shows "Retour à ma semaine" (back to `/composer?jour=N`) and the day picker starts on that day.
- `PlanSemaineService.lienSemaine` is where "Ma semaine" links go: `/composer`, or `/commandes/:id/modifier` while an order is being changed.

### Disliked ingredients (decided 2026-12-03)

- In `/espace`, under the allergens, "Ingrédients que vous n'aimez pas": the `aliments-picker` child component (`@Input` groups + selection, `@Output selectionChange`) shows ~100 basic foods grouped in 9 families (collapsible `<details>`), a search box (ignores case and accents) and the chosen foods as removable chips. Stored as ids in `Profil.alimentsExclus` (one `FormControl<string[]>`, not one control per checkbox). Old saved profiles without the field still load (merged over defaults).
- The list lives in `AlimentService` (reference data, like the diets in `RegimeService`). Meal ingredients are free text ("Persil, coriandre, cumin, oignon"), so each food has keywords matched as whole words with an optional plural, plus `sauf` phrases removed first ("pomme" ignores "pommes de terre", "olive" ignores "huile d'olive", "chou" ignores "chou-fleur"). A check on 2026-12-03 found every one of the 177 ingredient names of `plats.json` in at least one food, and every food in at least one meal. **When a meal with a new kind of ingredient is added, add a food or a keyword to `AlimentService`.**
- Effect: `PlatService.adaptes(regime, allergenes, alimentsExclus)` drops those meals, so they disappear from the catalogue (with a "N plats masqués selon vos exclusions" line), the composer and the meal page's add button; `PlanSemaineService.ajouter()` refuses them. The meal page shows a notice naming the disliked foods. Unlike allergens (health), a disliked food does **not** block saving an existing order that already contains it: it is a taste preference.

### Admin meal management (decided 2026-12-03, plan task 5.4, front only)

- `/admin/plats` lists every meal (search on name, cuisine or diet) with Voir / Modifier / Supprimer and "+ Ajouter un plat". `/admin/plats/nouveau` and `/admin/plats/:id/modifier` share `AdminPlatFormComponent` (admin URLs use the id; public URLs keep the slug). Reached from the footer link "Espace administrateur". **Not protected yet**: `adminGuard` comes with login (task 5.3).
- `PlatService` owns the CRUD: `creer`, `modifier`, `supprimer`, `reinitialiser`, `nomDisponible`, `peutSupprimer`. Once the admin changes anything, the whole catalogue is saved in `localStorage` (`hfa.plats`) and read from there instead of `plats.json`; "Rétablir le catalogue d'origine" clears it. With the API, these methods become `POST/PUT/DELETE /api/plats`.
- Rules: the slug is generated from the name at creation and **never changes** (it is the public URL); names are unique ignoring case, accents and œ/æ; a meal in a `validee` order can't be deleted; orders keep their `prixUnitaire`, so a price change only affects new orders.
- Reactive form with nested `FormGroup`s (`macros`, `micros`), checkbox `FormArray`s (créneaux, régimes, allergènes) and growable `FormArray`s (ingrédients, atouts). Custom validators: `auMoinsUnValidator` (at least one box ticked), `nomUniqueValidator` (takes a function, so it stays service-free), `nutrimentsValidator` (group validator: sugars ≤ carbs, saturated ≤ fat). On an invalid submit, every error shows and focus moves to the first wrong field.

### Meal data rules

- Pregnancy-safe rules applied to the data: eggs cooked through (no raw-egg mousses), pasteurised or aged hard cheese only, fish and seafood always cooked (poke uses cooked salmon), low-mercury fish, no liver.

## Course requirements (from the énoncé, all mandatory unless marked bonus)

### Angular
- [x] Reusable components communicating with `@Input` / `@Output` (`regime-picker`, `plat-card`)
- [x] Structural directives (`*ngIf`, `*ngFor`, see template rules) **and at least one custom pipe** (`PrixPipe`, `RegimeNomPipe`)
- [x] Business logic and data access in services, via dependency injection (`PlatService`, `RegimeService`)
- [x] Routing with navigation **and route parameters** (`/plats/:slug`, `/commandes/:id`, `/admin/plats/:id/modifier`, plus `?regime=` query param)
- [x] Reactive forms with validation, **including a custom validator** (profile form in `espace`, `budgetValidator`; admin meal form with `auMoinsUnValidator`, `nomUniqueValidator`, `nutrimentsValidator`)
- [ ] `HttpClient` consuming our own REST API with **full CRUD** (CRUD for meals and orders exists in the services on localStorage; switch to HttpClient once the API exists)
- [x] State management with services **and Signals** (diet, profile, catalogue, week plan and orders are all signals in services)
- [ ] Unit tests for **at least one service and one component**
- [ ] Bonus: guards (auth / roles) (started: `profilCompletGuard` protects the composer; auth/role guards come with login)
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
- [x] Repo inside the course organisation: decided 2026-12-02, it is **`Developpement-Web-IGL3/bentekaya-emna-healthy-for-all`** (the `origin` remote), not `Angluar-ICE4`. Teacher added as collaborator: still to check.
- [ ] GitHub Project "Suivi du projet - Healthy for All" with columns 📌 Backlog, 📝 À faire, 🔄 En cours, 👀 En revue, ✅ Terminé, owned by the `Developpement-Web-IGL3` org. The user creates it by hand from [docs/github/kanban-manuel.md](docs/github/kanban-manuel.md) (project setup, labels, milestones, the 38 Issue texts with their starting column). [docs/github/creer-kanban.ps1](docs/github/creer-kanban.ps1) automates the same thing with `gh` if ever wanted.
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
- `.claude/launch.json` (preview servers) is committed, but its `dist-static` entry points to a machine-specific temp script (a ~10-line Node static server with SPA fallback, recreated in the session scratchpad when missing); don't rely on it elsewhere.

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
- Child components receive data with `@Input` and report user actions with `@Output`; only pages talk to services (pipes may inject a service for lookups, e.g. `RegimeNomPipe`).
- The app runs with `LOCALE_ID = 'fr'`: use the `number` pipe for decimals (2,5 not 2.5) and `PrixPipe` for prices (12,500 DT).
- Static data files go in `frontend/public/data/`. Styles used by several components go in `src/styles.scss`: `.ig`, `.sr-only`, `.page`, `.page-title`, `.panel`, `.notice*`, `.back`, `.statut`, and form primitives `.field`, `.input`, `.hint`, `.field-error`.

## Template rules (required)

- Use the structural directives `*ngIf` and `*ngFor` (import `NgIf` / `NgFor` from `@angular/common` in the component's `imports`). The course accepts either syntax; this project uses these.
- Do **not** use the built-in control flow blocks `@if`, `@for`, `@switch`.
- Add `trackBy` to `*ngFor` on lists that get re-filtered.
- Read signals in templates by calling them: `*ngIf="plan()"`.

## Styling

- Design tokens (colours, radii, fonts) and shared primitives (`.container`, `.section`, `.btn*`, `.chip`, `.eyebrow`) live in `src/styles.scss`. Reuse them instead of redefining per component.
- Fonts: Bricolage Grotesque (headings), Inter (body), loaded from Google Fonts in `src/index.html`.
- Every layout must work down to 375 px wide.
- The header switches to the mobile menu below 1080 px (5 nav links since "Nos plats" was added).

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
