# Campus SkillSwap — Premium Redesign (Supabase, static frontend)

This is a full visual redesign of the original static frontend. **No
functionality changed**: it's still a static site (no Node/Express/Mongo)
that talks directly to Supabase from the browser, using the same tables,
columns, and queries as before.

---

## 1. Add your Supabase publishable (anon) key

Open `js/script.js` and find this near the top:

```js
const SUPABASE_URL = "https://kdlwzsrkslfpkuvviajg.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_xfevVhdi5NjIyyh6sauLTA_CH23H50S";
```

Replace the key with your real publishable/anon key from **Supabase
Dashboard → Settings → API → Project API keys** if it changes. This key is
safe to expose in frontend code.

---

## 2. Table columns (unchanged)

**`students`**: `full_name`, `skill_name`, `skill_level`, `category`,
`description`, `availability`, `contact_email`

**`contacts`**: `name`, `email`, `message`

Same RLS policy requirements as before — `INSERT` for `anon` on both
tables, plus `SELECT` for `anon` on `students`.

---

## 3. Run locally

No build step. Serve the folder statically:

```bash
npx serve .
```

or open `welcome.html` / `index.html` directly in a browser.

---

## 4. Deploy

100% static — drag-and-drop this folder into Netlify, Vercel, or GitHub
Pages, or connect your repo and set the publish directory to this folder.

---

## What changed in this redesign

- **Visual system**: new palette (`#2563EB` primary / `#7C3AED` accent /
  `#F8FAFC` background), Plus Jakarta Sans + Inter typography, glassmorphic
  floating navbar, gradient CTAs, soft shadows, rounded cards.
- **New pages**: `welcome.html` (one-time splash, remembered via
  `localStorage`, redirects into `index.html`).
- **Dark mode**: toggle in the navbar, persisted via `localStorage`
  (`js/theme.js`).
- **CSS split**: `css/styles.css` (design system + layout),
  `css/animations.css` (keyframes, scroll reveal, reduced-motion support),
  `css/responsive.css` (tablet/mobile breakpoints).
- **JS split**: `js/script.js` (nav, Supabase reads/writes, forms —
  logic and queries unchanged), `js/theme.js` (dark mode),
  `js/welcome.js` (splash page).
- **Browse Skills**: search + category **pills** (functionally identical
  to the old dropdown filter), animated skeleton loading cards, avatar
  initials, skill-level/availability badges.
- **Offer a Skill**: two-column layout with a live progress bar and a
  dedicated success state — same validation rules and the same
  `supabaseClient.from("students").insert(...)` call as before.
- **Contact**: info cards + the same
  `supabaseClient.from("contacts").insert(...)` call as before.
- No Bootstrap, no Tailwind — plain HTML/CSS/JS throughout.
