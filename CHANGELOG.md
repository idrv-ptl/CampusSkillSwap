# Campus SkillSwap — UI/UX Refinement Pass

## What this pass covers

This is a refinement of the existing dark violet "premium" redesign — not a
rebuild. Structure, routing, file/folder layout, and all IDs the JS depends
on are unchanged.

### Visual polish
- Reworked color tokens (`:root` / `[data-theme="light"]`) for stronger
  contrast, especially in light mode where muted text and lilac accents
  were previously too low-contrast against white.
- Added a small spacing/shadow/focus-ring token set (`--space-*`,
  `--shadow-sm`, `--focus-ring`) reused across components instead of
  one-off values.
- Elevated student cards, info cards, and testimonials with clearer hover
  states, richer badge/pill contrast, and level badges that now carry a
  matching border tint.
- Refined buttons (tighter letter-spacing, clearer disabled state) and
  form fields (stronger focus ring, more visible error banner).
- Polished empty/error/loading states on Browse Skills, including a
  distinct red-tinted icon treatment for the load-error state.
- Tightened footer contrast and link hover feedback.

### Accessibility
- Added a skip-to-content link (`.skip-link`) and `id="main"` on every
  page's `<main>`.
- Added `aria-live="polite"` to the student grid/loading/no-results
  states and `role="alert"` to the load-error state and both form error
  banners, so screen reader users are notified of async changes.
- `js/script.js` now also sets `aria-current="page"` on the active nav
  link (in addition to the existing `.active` class) — purely additive,
  no existing logic touched.
- Confirmed visible focus rings site-wide via `:focus-visible`.

## Explicitly unchanged
- Supabase URL, anon key, and the `students`/`contacts` select/insert
  calls and column names.
- All element IDs referenced by `js/script.js` (`studentGrid`,
  `offerForm`, `contactForm`, `menuToggle`, `themeToggle`, category
  pills, etc.).
- Search/filter logic, form validation rules, success/error flows,
  welcome-page one-time `localStorage` behavior, and dark-mode
  persistence.
- File names and folder structure (`css/`, `js/`, root-level `.html`
  pages) — deploys to Netlify as-is with zero config changes.
