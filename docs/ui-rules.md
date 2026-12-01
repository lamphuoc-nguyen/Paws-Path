# Paws & Path UI Rules

These rules apply to anything visible in `frontend-app/`. They are written from the code as it is today: the kits, tokens and helpers named here already exist, so the rules mostly say *use them, don't rebuild them*.

Words like **must** are hard rules: break one only with a code comment saying why. **Should** means the default; deviate when you have a reason.

---

## 1. Know which surface you are on

Paws & Path has two visual languages. Every screen belongs to exactly one.

| | **Game surface** | **App surface** |
|---|---|---|
| Who | Students (children) | Teachers, school admins, parents, admins, visitors |
| Where | `/map` and everything it opens: HUD, lessons, books, shop, quizzes, Mai's dialogue | Landing, login/register, `/teacher-*`, `/class-management`, `/parent/*`, `/school/*`, `/admin` |
| Look | Kenney UI pack: bevelled 9-slice panels, glossy buttons, pixel art, sound | Clean dashboard: Tailwind tokens, rounded cards, Lucide icons, silent |
| Kit | `components/HUD/skin/*` | `components/ui/*`, `layouts/AppShell.tsx`, `layouts/TeacherShell.tsx` |

- **1.1** A screen **must** use one kit. Don't put a `GameButton` on a parent dashboard or a `ui/Button` in a HUD panel.
- **1.2** The one bridge is `Modal`: use `tone="game"` (or `"bare"`) inside the game, and `"light"`/`"dark"` on app pages.
- **1.3** Teacher tools that open the map (`MapSlideshow`, live class) are app chrome around a game canvas: the shell and controls follow the app rules, and whatever renders on the map follows the game rules.

---

## 2. Components: reuse before you build

Before writing markup, check whether one of these already does it.

**App surface (`components/ui/`)**

| Need | Use |
|---|---|
| Button | `Button` with `variant` `primary` / `secondary` / `ghost` / `danger` / `accent`, plus `loading` |
| Text, select or textarea input | `Field` (label, hint, error and ARIA are wired for you) |
| Dialog | `Modal` |
| Loading, error or empty data | `LoadingState`, `ErrorState` (with `onRetry`), `EmptyState`, `Skeleton` from `States.tsx` |
| Feedback after an action | `useToast()` from `Toast.tsx` |
| Page title row | `PageHeader` |
| Page frame with sidebar | `AppShell` (school/parent) or `TeacherShell` |
| School tables, metrics, status pills | `DataTable`, `MetricCard`, `StatusPill`, `SwitchControl`, `InfoRow` in `pages/school/components/SchoolUI.tsx` |
| Parent cards and toggles | `SectionCard`, `ChildCard`, `ToggleRow`, `PlanBadge` in `pages/parent/components/ParentUI.tsx` |

**Game surface (`components/HUD/skin/`)**

| Need | Use |
|---|---|
| Button | `GameButton` with `color`, `size`, `loading` and `icon` |
| Icon-only button | `GameIconButton` (its `label` prop is required) |
| Window or panel | `GamePanel` (optional coloured `title` bar) |
| Row or info box inside a panel | `GameWell` |
| Any other framed box | `SkinFrame` with a piece from `uiSkin.ts` |
| Icon | `GameIcon name="…"` (semantic names from `gameIcons.ts`) |
| Mai talking | `NPCDialogueBox` and the `.dlg-*` classes in `index.css` |

- **2.1** You **must not** write a raw `<button>` when `Button`, `GameButton` or `GameIconButton` fits. A raw `<button>` is fine for genuinely custom controls (a map pin, a card that is itself the target), but it then owes everything rule 6 asks for.
- **2.2** If two screens need the same new piece, add it to the kit (or to `SchoolUI` / `ParentUI` if it's only for that role), not twice in two pages.
- **2.3** Components **must not** hard-code asset paths. Add the file to `uiSkin.ts`, `gameIcons.ts` or `SFX`, and refer to it by name.

---

## 3. Colour

**App surface: use the Tailwind tokens from `tailwind.config.js`.**

| Token | Hex | Use for |
|---|---|---|
| `ink` (`900`, `800`) | `#090F43` | Main text, sidebar background |
| `brand` (`600`, `500`, `400`) | `#002DAC` | Primary actions, links, focus rings |
| `accent` | `#C2FE47` | One standout call to action per view; always with `text-ink` |
| `accent-pink` | `#FB50DA` | Decoration only, never for text |
| `surface`, `surface-alt` | `#F4F6FF` | Page and card backgrounds |
| `muted` | `#5B6280` | Secondary text |
| Tailwind `red-*`, `amber-*`, `emerald-*` | | Error, warning and success states |

- **3.1** App pages **must not** use raw hex in class names (`text-[#…]`, `bg-[#…]`). If no token fits, add one to `tailwind.config.js` first.
- **3.2** Status colour is never the only signal: pair it with an icon or a word ("Paid", "Overdue").

**Game surface: colours come from the pack.**

- **3.3** Use the five pack colours (`blue`, `green`, `grey`, `red`, `yellow`) through `GameColor`, and use `ON_COLOR[color]` for text on them. **Never put white text on a pack piece**: it fails contrast on every one of them (blue measures 3.0:1).
- **3.4** Body text on grey panels is `#2b2f45`, and secondary text is `#4a4f68`. These are the two most-copied hex values in the repo (about 330 uses); new code should add them as tokens (for example `game-ink` and `game-muted`) rather than paste them again.
- **3.5** Text **must** reach WCAG AA: 4.5:1 for normal text, 3:1 for text 24px and up (or 18.66px bold). Placeholder text counts.

---

## 4. Typography

| Family | Tailwind | Use for |
|---|---|---|
| Nunito | `font-sans` (default) | All body and UI text, both languages |
| Baloo 2 | `font-display` | Headings (`h1`–`h3` get it automatically), buttons, panel titles |
| Kenney Future | `font-game` | Digits and short Latin-only labels (scores, "XP", "LV 3") |

- **4.1** Kenney Future has **no Vietnamese glyphs**. It **must never** render translated text, only numbers and fixed Latin labels.
- **4.2** Minimum text size is 12px (`text-xs`) anywhere, and 14px (`text-sm`) for anything a child has to read to play. No `text-[10px]`.
- **4.3** Upper-case (`uppercase`) is for game buttons and panel titles only. Sentences stay in normal case.

---

## 5. Language (English and Vietnamese)

Every screen ships in English and Vietnamese (`src/i18n/locales/{en,vi}`).

- **5.1** Every user-visible string **must** go through `t()`, including `aria-label`, `alt`, `title` and toast text. No literals in JSX.
- **5.2** A new key **must** be added to **both** `en` and `vi` in the same change, in the feature's namespace (`teacher.json`, `shop.json`…). Shared words (Loading, Retry, Save) live in `common.json`.
- **5.3** Design for either language. Overall the two are about the same length (Vietnamese is within 2% of English across the locale files), but individual labels can differ a lot in either direction, so labels **must** wrap or truncate cleanly: never set fixed widths on text containers.
- **5.4** Vietnamese stacks accents above and below letters (Ễ, Ộ, ặ), and upper-case makes them taller. Check that nothing is clipped wherever text is `uppercase`, `leading-none` or inside `overflow-hidden` / `truncate`, and give such text enough line height.
- **5.5** Format dates, numbers and money with the current locale (`Intl.*`, `i18n.language`), never by hand. Money is VND.
- **5.6** Don't build sentences by concatenating translated pieces; use interpolation (`t("key", { name })`) so each language controls word order.

---

## 6. Accessibility

- **6.1** Every input **must** have a visible label tied to it. `Field` does this; placeholders are not labels.
- **6.2** Every dialog **must** use `Modal` (role, labelled title, Esc, focus trap and focus restore).
- **6.3** Never remove the focus outline without a replacement. The global `:focus-visible` style in `index.css` covers most cases; a component that overrides it **must** provide its own visible ring.
- **6.4** Icon-only controls **must** have an `aria-label` (use `GameIconButton`'s `label` or Lucide with `aria-label`). Decorative images and icons get `alt=""` or `aria-hidden="true"`.
- **6.5** Errors use `role="alert"`; progress and success messages use `role="status"` or `aria-live="polite"`. `Toast`, `Field` and `States` already do this.
- **6.6** Tap targets are at least 44×44px on the app surface (`Button`, `Field` already are). On the game surface use `GameButton` `md` (48px) or `lg` by default; `sm` (40px) only in dense HUD rows.
- **6.7** Everything clickable **must** work with the keyboard: use real `<button>` and `<a>` elements, not clickable `<div>`s.
- **6.8** Pages have one `<main>` landmark (`AppShell` provides `id="main"`).

---

## 7. Data states

- **7.1** Every screen that loads data **must** handle all three outcomes: loading (`LoadingState` or `Skeleton`), failure (`ErrorState` with a working `onRetry`) and nothing found (`EmptyState`).
- **7.2** A failed action **must** tell the user (toast or inline error). `console.error` alone is not feedback.
- **7.3** Buttons that start a request show `loading` and are disabled until it finishes, so they can't be double-submitted.
- **7.4** Don't ship dead controls. A button that does nothing yet is hidden or disabled with a "coming soon" hint.

---

## 8. Layout and responsiveness

- **8.1** Every screen **must** work from 360px wide up, with no horizontal page scroll. Check 360px, 768px and 1280px before merging.
- **8.2** No fixed pixel widths on page-level containers (`w-[610px]`, `ml-[395px]`). Use `max-w-*`, grids and breakpoints. App pages get their sidebar and drawer from `AppShell`.
- **8.3** On the map, HUD panels **must** stay inside the viewport on a phone and leave the map usable; panels over the map get an opaque or 85%+ backing so map labels don't show through text.
- **8.4** Spacing follows Tailwind's scale (`gap-2`, `p-4`, `p-6`…). Arbitrary spacing values (`p-[13px]`) need a reason.

---

## 9. Motion

- **9.1** Animations **must** respect `prefers-reduced-motion`. CSS animations are already stopped by the global rule in `index.css`; JavaScript animations (canvas, `requestAnimationFrame`, map fly-tos) **must** check it themselves.
- **9.2** The one exception is lesson drawings, which animate under reduced motion only when the player turns on *Always animate lesson drawings*. Build lesson visuals with `motionCss()` and `motionForcedOn()` from `components/learn/visuals/motion.ts`.
- **9.3** New keyframes go in `tailwind.config.js` (or `index.css` for multi-part effects), named for what they do. Don't define one-off keyframes inside components.
- **9.4** Motion explains something (a reward landing, a panel opening). Keep UI transitions under about 400ms; looping effects are for rewards and decoration, never behind text someone is reading.
- **9.5** Heavy map effects (weather, 3D, particles) **must** respect the player's graphics tier from `GraphicsToggle`, and degrade to nothing on `low`.

---

## 10. Sound (game surface only)

- **10.1** Play sounds only through `playUiSound()` and `playSfx()` in `utils/uiSound.ts`. They honour the player's sound setting; `new Audio()` elsewhere does not.
- **10.2** `GameButton` already clicks. Don't add a second sound to its `onClick`; pass `sound={false}` if the action plays its own effect.
- **10.3** Sound accompanies a visible change, never replaces it: anything a sound tells you must also be on screen.
- **10.4** The app surface is silent.

---

## 11. Writing for children

The game surface is built for students in grades 4–6 (ages 9–12), following Vietnam's GDPT 2018 curriculum (see `docs/skills-map.md`).

- **11.1** Short sentences, everyday words, one idea per line. Explain a new term the first time it appears.
- **11.2** Wrong answers get a hint, not a scolding: say what to try next.
- **11.3** Mai speaks in her own warm, encouraging voice; keep her lines in the `npc` namespace so both languages stay in character.
- **11.4** Rewards (XP, coins, badges) must show what earned them.

---

## 12. Assets and licences

- **12.1** New art, icon or sound files go under `public/` next to their pack, with the licence file kept alongside.
- **12.2** Use the pack's `Double` (2x) PNGs at `scale: 0.5` so they stay sharp on high-DPI screens.
- **12.3** Before release, confirm the licence of the *Cozy UI Pack* (`public/icon-assets`): it is a demo with no licence file (see `gameIcons.ts`). Kenney's pack is CC0 and gvesster's icons allow commercial use.

---

## Before you merge a UI change

- [ ] One surface, one kit (rule 1)
- [ ] No raw hex on app pages, no white text on pack colours (rule 3)
- [ ] Every string is in both `en` and `vi` (rule 5)
- [ ] Inputs labelled, dialogs use `Modal`, focus visible, icon buttons labelled (rule 6)
- [ ] Loading, error and empty states handled; failures reach the user (rule 7)
- [ ] Checked at 360px in both languages, with no clipped Vietnamese accents (rules 5.3, 5.4 and 8.1)
- [ ] Reduced motion and graphics tier respected (rule 9)

---

## Where the code stands today

These numbers come from `frontend-app/src` on 2026-11-30. Treat them as a cleanup backlog: new code follows the rules, and old code is fixed when it is touched.

- **Hard-coded hex colours:** 624 uses of `…-[#hex]` across 173 `.tsx` files. `Landing.tsx` has the most (35), followed by `PassportBook.tsx` (28) and `LessonView.tsx` (26).
- **Raw buttons:** 226 `<button>` elements, while 66 files import one of the button kits. Many are legitimate custom targets; the rest should move to the kits.
- **Translation coverage:** 134 of the 173 `.tsx` files use `useTranslation`. The remainder are mostly drawings and layout; check any with visible text.
- **Older audit:** `docs/audit-2026-10-02.md` (findings U1–U24) records what was fixed and what is still open.
