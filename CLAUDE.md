# Healthy for All

Marketing site + future app for therapeutic meal delivery (Tunisia). UI copy is in **French**.

Stack: Angular 21 (standalone components), SCSS, Vitest. Node 20, npm.

## Commands

- `npm start`: dev server on http://localhost:4200
- `npm run build`: production build (fails if a component stylesheet is over 8 kB, warns over 4 kB)
- `npm test`: unit tests (Vitest)

## Folder structure (required)

Flat, by kind. Do **not** use `core/`, `shared/` or `features/` folders.

```
src/app/
  components/   one folder per component: <name>/<name>.component.{ts,html,scss}
  models/       interfaces and types: <name>.model.ts
  services/     injectable services: <name>.service.ts
  app.ts / app.html / app.routes.ts / app.config.ts
```

- Pages (routed components such as `home`) also live in `components/`.
- Class names carry the suffix: `HeaderComponent`, `RegimeService`. Model files hold interfaces only (plus small constant maps tied to them).
- Static content (régimes, steps, plans) comes from services, never hard-coded inside component classes.

## Template rules (required)

- Use the structural directives `*ngIf` and `*ngFor` (import `NgIf` / `NgFor` from `@angular/common` in the component's `imports`).
- Do **not** use the built-in control flow blocks `@if`, `@for`, `@switch`.
- Add `trackBy` to `*ngFor` on lists that get re-filtered.

## Styling

- Design tokens (colours, radii, fonts) and shared primitives (`.container`, `.section`, `.btn*`, `.chip`, `.eyebrow`) live in `src/styles.scss`. Reuse them instead of redefining per component.
- Fonts: Bricolage Grotesque (headings), Inter (body), loaded from Google Fonts in `src/index.html`.
- Every layout must work down to 375 px wide.

## Placeholders still to fill

`[PRIX]`, `[VOTRE ZONE]`, `[JOURS / CRÉNEAUX]`, `[ADRESSE]`, `[TÉLÉPHONE]`, `[EMAIL]` in `services/content.service.ts`, the hero and the footer.
