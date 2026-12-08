# Repository Guidelines

## Project Structure & Module Organization

32 CarWash is a React/TypeScript landing page with a read-only Tiendanube catalog and external checkout.

- `src/App.tsx` composes sections; `src/components/` contains UI components.
- `src/catalog/` contains catalog types, API service, and hook; `src/data.ts` centralizes business links and content.
- `backend/src/catalog/` separates controller, service, and model; `api/v1/catalog.js` exposes the Vercel endpoint.
- `public/images/` holds brand assets; `scripts/prerender.mjs` generates prerendered content.
- `tests/` contains backend and browser checks. Maintain module contracts and configuration in `frontend/README.md` and `backend/README.md`.

## Build, Test, and Development Commands

- `pnpm install`: install dependencies using `pnpm-lock.yaml`.
- `pnpm dev`: run Vite with the local `/api/v1/catalog` endpoint.
- `pnpm lint`: run ESLint, including TypeScript and React Hooks rules.
- `pnpm test:backend`: run Node's built-in backend tests.
- `pnpm build`: check TypeScript, bundle assets, and prerender the homepage.
- `pnpm preview`: serve `dist/`; production API functions require Vercel.
- `node tests/verify-catalog.mjs`: run Playwright catalog checks against a running server. Configure `TEST_BASE_URL` and `PLAYWRIGHT_MODULE` when needed.

## Coding Style & Naming Conventions

Follow existing two-space indentation, single quotes, and omitted semicolons. Use PascalCase component filenames, `use`-prefixed hooks, explicit TypeScript contracts, and ES modules. Keep backend responsibilities separate and frontend services dedicated to their modules. Preserve accessible controls, responsive layouts, Spanish UI text, and visible success/error feedback.

## Testing Guidelines

Backend tests use `node:test` and `node:assert/strict` in `tests/backend.test.js`; browser scripts use Playwright. Cover normalization, pagination, cache behavior, validation, and safe errors. No numeric coverage threshold is configured. Run lint, backend tests, and build; manually verify changed flows and responsive behavior before completing a module.

## Commit & Pull Request Guidelines

History uses Conventional Commits with Spanish descriptions, for example `feat(landing): integrar catálogo`. Supply a proposed message per completed module; do not commit automatically. PRs should explain behavior, validation, configuration changes, and related issues; include screenshots for visual changes.

## Security & Change Boundaries

Keep Tiendanube credentials server-side in `.env.local` or deployment variables; never expose them through `VITE_` variables. Follow `.env.example`. Request permission before changing global layout, routing, authentication, shared hooks, base styles, or global reusable components. Preserve unrelated working-tree changes.
