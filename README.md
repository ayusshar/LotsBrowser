# Lots Browser

NorthLadder Trading — UI/UX Engineering Manager machine test submission.

For the full record of functional and technical decisions made during this project, see [Decisions.md](Decisions.md).

---

## Setup

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm lint
pnpm typecheck
pnpm test
```

Requires Node 20+ and pnpm 9+.

---

## Stack & library choices

| Concern | Choice | Why |
|---------|--------|-----|
| Framework | Next.js 15 (App Router) | Route handlers serve the mock API in the same repo; `next-intl` integrates with App Router natively; `useSearchParams` / `useRouter` are built-in — no extra packages for URL state. |
| Language | TypeScript 5 (`strict: true`) | Enforced at the tsconfig level; `unknown` + narrowing throughout, no `any`. |
| Styling | Tailwind CSS v4 | Utility-first, RTL support via `rtl:` variants, no runtime cost. |
| Linting / formatting | ESLint (`eslint-config-next`) + Prettier | Next.js config covers React, hooks, and import rules out of the box; Prettier handles formatting so ESLint stays focused on correctness. |
| Server state | TanStack Query v5 | `useInfiniteQuery` maps exactly to `{ items, nextCursor }`; optimistic mutation flow (`onMutate` → `onError` → `onSettled`) is first-class; `staleTime` avoids redundant refetches on back-navigation. |
| URL state | Hand-rolled `useLotFilters` (Next.js `useSearchParams` + `useRouter`) | `nuqs` solves the same problem but adds a dependency that the built-in hooks already cover; a thin custom hook with typed getters / setters is easier to reason about and test. |
| Form / validation | React Hook Form + Zod | Zod schema is the single source of truth for both TypeScript types (`z.infer<>`) and runtime validation; RHF is uncontrolled so no per-keystroke re-renders; `zodResolver` wires them with one line. |
| Localisation | next-intl | First-class App Router support (middleware + server components); path-based locale routing (`/en`, `/ar`) built-in; missing key is a type error at build time. |
| Infinite scroll | IntersectionObserver sentinel | A 1px sentinel at the bottom of the grid triggers `fetchNextPage` when it enters the viewport (rootMargin 300px). With 100 fixtures and a page size of 12, normal scrolling exercises 8–9 pages. The DOM growth is bounded enough that virtualisation was not needed at this list size. |
| Design system | Own primitives — Radix UI headless + Tailwind | Radix supplies focus-trap, keyboard navigation, ARIA, and portal positioning for Dialog, Select, and Tooltip; all visual styling is Tailwind. Button, Input, Badge, Spinner, and Alert are plain HTML + Tailwind. Everything lives in `components/ui/`. |
| Test runner | Vitest + React Testing Library | Vitest runs in the same Vite/TS environment as the app — zero extra config; RTL tests components from the user's perspective. |
| Client state | None (TanStack Query + URL state + `useState`) | No cross-feature shared state emerged that justified adding Zustand. |

---

## Design notes

### Framework — Next.js 15 App Router

Chose Next.js because the mock API fits naturally as route handlers in the same project — no separate server process, no MSW service worker registration. `next-intl` integrates at the middleware level, so locale routing is declarative. `useSearchParams` and `useRouter` are built-in, so URL state needs no extra library.

Vite + React Router would have required MSW for the mock API and more manual i18n wiring. The tradeoff is Next.js's larger surface area, but for a project of this scope the productivity gain is worth it.

### Mock API — Next.js route handlers

`GET /api/lots` accepts `status[]`, `search`, `sort`, and `cursor` query params and returns `{ items, nextCursor }`. It randomly returns 401 on roughly 1 in 10 calls so the auth redirect path is exercisable without configuration. `POST /api/lots/:id/offers` fails with `{ error }` roughly 1 in 5 times. A `GET /api/session` endpoint returns the current user's `{ userId, permissions }` so the client can read permissions on mount without decoding a cookie.

Two hardcoded mock users in `lib/session.ts` (`user-full` with `["lot:read", "lot:offer"]` and `user-readonly` with `["lot:read"]`). A `mock-session` cookie carries the `userId`. The `/login` stub page has two buttons — "Sign in as Full User" and "Sign in as Read-only User" — so both permission scenarios are reviewable without any configuration.

### Pagination — infinite scroll

Chose infinite scroll over traditional pagination because lots are time-sensitive (the sort is `closesAt` ascending) — navigating to page 3 and losing context of what closed on page 1 is a worse UX than a continuous list. A small sentinel `<div>` at the end of the grid is observed via `IntersectionObserver`; once it intersects the viewport (with a 300 px root margin so the next page starts loading before the user hits the bottom), `fetchNextPage()` runs.

The fixture set is 100 lots and the API serves 12 per request, so scrolling the listing fully exercises 8–9 pages. At this scale the unbounded DOM growth from rendering every loaded card is not a problem, so DOM virtualisation is intentionally not used — the IntersectionObserver pattern is a smaller surface area than `@tanstack/react-virtual` and keeps scroll-position behaviour native. If the result set were ten times larger, swapping in a virtualizer would be the next step.

Mock API has an artificial 1000 ms delay on `GET /api/lots` so the loading and pagination states are visible end-to-end during review.

### URL state ↔ persisted sort reconciliation

URL is always authoritative. On mount: if the URL contains a valid `sort` param, use it. If not, read `localStorage` and apply it via `router.replace` (so the back button is not polluted). When the user changes sort: update the URL with `router.push` and write to `localStorage` simultaneously.

The resolution logic lives in a pure function `resolveSort(urlSort, storedSort, defaultSort)` — isolated, deterministic, easy to unit test. The default (no URL param, no stored pref) is `closesAt_asc`.

### Search — debounce + minimum length

The search input keeps a local React state (`searchInput`) that updates immediately so typing feels instant, but the URL (and therefore the API request) is only updated after a 400 ms debounce window of inactivity. The URL is also only updated when the value is empty or has at least 3 characters — short prefixes like `"a"` or `"co"` would match a large fraction of the catalogue and aren't useful as filters. Clearing the input (back to empty) is allowed through the debounce so the listing returns to the unfiltered view.

### Offer dialog state machine

States: `idle | submitting | success | error | offline`

`navigator.onLine` is checked before the mutation fires. If offline, the dialog moves to `offline` immediately — no request sent, no double-submit risk. On server error the optimistic update is rolled back via TanStack Query's `onError` callback and the error message is shown inline. Retry is always manual — no automatic retry on any path. The state machine is a plain object + discriminated union rather than a state-machine library; it covers five states cleanly without the overhead.

### Localisation and RTL

Path-based routing: `/en/lots` and `/ar/lots`. Root layout sets `<html dir="rtl">` for Arabic. Tailwind `rtl:` prefix handles mirrored layout (flex direction, padding, text alignment). A `<LocaleSwitcher>` component in the page header renders links to `/en/lots` and `/ar/lots` preserving existing query params. Every visible string is an `i18n` key — `pnpm lint` fails on bare string literals in JSX.

---

## Testing notes

**What I tested and why:**

- `resolveSort` (unit) — pure function with five distinct branches; the sort-persistence behaviour is subtle enough to break silently without a test.
- Offer dialog state transitions (unit) — the offline / error / rollback paths are the most likely to regress; covering the state machine in isolation is faster and more precise than an integration test.
- "Open dialog → submit → API fails → user sees error → retries → success" (integration) — this is the highest-risk user path; it exercises the optimistic update, rollback, and reconciliation together.
- "Submit while offline → no request fired → error shown" (integration) — validates the double-submit guard, which has no visible UI signal until it breaks.

**What I deliberately did not test:**

- Display-only components (`<LotCard>`, `<StatusBadge>`) — no logic to cover; snapshot tests would only catch accidental renames.
- `useLotFilters` URL serialisation — trivial string operations; the value is in `resolveSort`, not the serialisation layer.
- E2E tests — out of scope per the brief.

---

## AI usage disclosure

I have used AI tools for following things:
Boilerplate generation, Mock data generation and setup(API data, and i18n data), Testing setup and writing test cases, Syntax lookup particularly for creation of ui common components, internationlisation, tailwind css, and testing setup, and for creation of README.md file.

---

## What I would do with another four hours or extra implementations that can be done (if required)

1 | Browser back button functionality thorough testing and improvement.

2 | DOM virtualisation — once the data grows past a few hundred items the grid scrolling and rendering will start to feel heavy on lower-end devices. We can use @tanstack/react-virtual to handle that.

3 | Skeleton can be added for loading state of cards.

4 | Currency converter — a small inline converter on each lot card (or in the offer dialog) to view the top offer and myLastOffer in the user's preferred currency. 

5 | Currency as per locale — a default display currency from the active locale (for example, ar → AED, en → GBP).

6 | To use Mobile Phone images and related data instead of default data provide by Lorem Picsum

7 | On click of lot card, can open a dialog or redirect to dynamic route for each lot card, to show more details about product
