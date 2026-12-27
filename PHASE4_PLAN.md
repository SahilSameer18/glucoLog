# Phase 4 Plan (Temporary) — React UI

Split into 2 small sub-phases using your exact folder structure (`api/`, `utils/`, `context/`, `hooks/`, `components/`, `pages/` — no `lib/` folder) and pure Tailwind CSS.

> Delete this file once Phase 4 is done (before committing).

---

## Design System (from `taste-skill`)

### 1. Font family *(locked: `Instrument Sans`)*
Loaded once from Google Fonts with 3 weights only (`400`, `500`, `600`). Crisp, Swiss-editorial precision that reads like a calm medical instrument.

*(No `700`/`800` heavy bolds — regular `400` carries large display type; size creates hierarchy, not weight.)*

### 2. Font weights *(strictly 3 weights total)*
- **`400` (Regular):** Body text, form inputs, dates, supporting copy, and large display headings.
- **`500` (Medium):** Button labels, nav links, form labels, reading slot names.
- **`600` (SemiBold):** Used rarely — only for the glucose `mg/dl` figures and the brand wordmark **Sweety**.

### 3. Type scale *(5 steps max, far apart)*
- **Small (`13–14px`, `leading-[1.45]`):** captions, helper/error text, nav meta.
- **Body (`16px`, `leading-[1.5]`):** paragraphs, inputs, list items, buttons.
- **Lead (`20–22px`, `leading-[1.35]`):** short subtitle / card metric labels.
- **Head (`32–40px`, `leading-[1.1]`, `tracking-[-0.025em]`):** page titles (`Readings`, `Reports`, `Sign in`).
- **Display (`56–72px`, `leading-[0.98]`, `tracking-[-0.035em]`):** hero wordmark on Auth split & big daily/monthly report average numbers.

Extra polish details:
- `font-variant-numeric: tabular-nums` on every `mg/dl` reading and date column.
- `text-underline-offset: 0.18em` on text links.
- `::selection` styled with the accent colour.
- Never change font weight on hover (causes text shift).

### 4. Colour theme *(locked: Deeper Mist Slate — tone steps, zero borders, zero drop shadows)*
- `--bg`: `#D0D7DC` (deeper, calm mist slate ground — low glare, easy on the eyes)
- `--surface`: `#E4E9EC` (soft elevated panel, one tone step up from ground)
- `--field`: `#D7DFE4` (borderless filled inputs; `2px` focus outline in `--accent`)
- `--ink`: `#182026` (deep slate charcoal text & primary headings)
- `--muted`: `#47555F` (secondary text; > 5:1 WCAG contrast on both `--bg` and `--surface`)
- `--accent`: `#355068` (calm muted steel blue — focus ring, active nav link, primary action, selection)
- `--accent-ink`: `#F2F5F7`
- `--danger`: `#8B2635` / `--danger-bg`: `#EAD8DC` (validation & server errors)

### 5. Spacing & rhythm *(from `layout.md`)*
- **Outer margins:** tight and consistent (`px-4 sm:px-6 lg:px-8`), single shared left anchor line across header and content.
- **Navbar:** plain single line, `h-16` (`64px`), no blur pill, no divider line — just space + ground tone.
- **Vertical rhythm:** generous breathing room between sections (`gap-10` to `gap-14`), tighter grouping inside forms (`gap-2` label-to-input, `gap-5` between fields).
- **Heading rule:** space *above* a heading is at least **2×** the space below it so every heading visually belongs to its content.
- **Corner radii (one consistent scale):** `rounded-lg` (`8px`) for buttons & inputs, `rounded-2xl` (`16px`) for main white surface panels.
- **Zero decorative chrome:** no `1px` box outlines, no shadows, no gradients, no emojis, no uppercase eyebrows.

---

## Phase 4A — API, Utils, Auth State & Auth Pages

### Files
1. **`client/.env.example`**
   - `VITE_API_URL=http://localhost:4000/api`
2. **`client/src/utils/constants.js`**
   - `SLOT_OPTIONS` (`FASTING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, `AFTER_DINNER`) and `SLOT_LABELS`.
3. **`client/src/utils/date.js`**
   - `getTodayDate()` returning local `YYYY-MM-DD`.
4. **`client/src/api/axios.js`**
   - Shared Axios instance (`baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api'`, `withCredentials: true`).
   - `getErrorMessage(err)` helper to pull `{ message }` from backend errors.
5. **`client/src/api/authApi.js`**
   - `me`, `login`, `register`, `logout`.
6. **`client/src/api/readingsApi.js`**
   - `list`, `create`, `update`, `remove`.
7. **`client/src/context/AuthContext.jsx`**
   - Calls `authApi.me()` on app load (handles `401` quietly as logged out — no redirect loop).
   - Provides `user`, `loading`, `login`, `register`, `logout`.
8. **`client/src/hooks/useAuth.js`**
   - Small hook wrapping `useContext(AuthContext)`.
9. **`client/src/components/ProtectedRoute.jsx`**
   - Shows loading state while checking session; redirects to `/login` if signed out.
10. **`client/src/components/Navbar.jsx`**
    - Sweety brand, links to **Readings** and **Reports**, user name, and **Logout** button.
11. **`client/src/pages/LoginPage.jsx`**
    - Email + password form, inline server error, link to Register.
12. **`client/src/pages/RegisterPage.jsx`**
    - Name + email + password form, inline server error, link to Login.

### Done when
- `npm run build` passes.
- Register, login, refresh (session stays via `httpOnly` cookie), and logout work in the browser.

---

## Phase 4B — Readings UI & Routes

### Files
1. **`client/src/components/ReadingForm.jsx`**
   - Slot dropdown, glucose value input (`mg/dl`), submit + cancel-edit button.
   - Displays server validation errors clearly next to the form.
2. **`client/src/components/ReadingList.jsx`**
   - Lists readings for the selected date with slot label, value in `mg/dl`, **Edit** and **Delete** buttons.
   - Friendly empty state when there are no readings.
3. **`client/src/pages/ReadingsPage.jsx`**
   - Date picker (`YYYY-MM-DD`, defaults to `getTodayDate()`).
   - Connects `ReadingForm` + `ReadingList` to `readingsApi`.
   - Handles loading, error, empty, add, edit, and delete states cleanly.
4. **`client/src/pages/ReportsPage.jsx`**
   - Simple placeholder until Phase 5.
5. **`client/src/App.jsx`**
   - Wraps app in `AuthProvider` and `BrowserRouter`.
   - Routes: `/login`, `/register`, `/readings` (protected, default redirect), `/reports` (protected placeholder), `*` → `/readings`.

### Done when
- `npm run build` and `npm run lint` pass.
- Full flow works in the browser: register → add → validation error → edit → delete → logout → login.
- Append Phase 4 Q&A to `docs/plan/INTERVIEW_NOTES.md`.
