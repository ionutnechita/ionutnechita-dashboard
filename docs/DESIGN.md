# Design

How the site looks and why, for whoever changes a page. The colours, the motion and the rules below live in
`assets/css/tailwind.css`; the components follow them.

## Colours

Two sets of variables, one for each kind of page, both in Tailwind's slate with the brand's orange:

| Pages | Variables | In markup |
| --- | --- | --- |
| public: home, privacy, sign-in, errors | `--site-*`, by role | `bg-site`, `bg-site-raised`, `text-site-fg`, `text-site-strong`, `text-site-muted`, `text-site-accent`, `border-site-line` |
| private: dashboard, account | shadcn's `--background`, `--card`, `--primary`… | shadcn's classes (`bg-card`, `text-muted-foreground`…) |

Each variable has a light value (`:root`) and a dark one (`.dark`), so a component names a role and works in both themes.
Write `text-site-muted`, not `text-slate-500 dark:text-slate-400`. In a component's own CSS, use `var(--site-muted)`.

- The page background and card colours are the same in both sets, so moving from the home page to the dashboard changes
  nothing but the content.
- Text in orange uses `--site-accent`: `#c2410c` on the light theme, `#fb923c` on the dark one. The brand's
  `#f97316` is too faint for text on white (2.8:1) and stays for fills, such as buttons with dark text.
- Titles in the brand's gradient use the `text-brand-gradient` class.
- Clerk's forms draw inside a shadow root of their own and take plain colours: `utils/clerkAppearance.ts` mirrors
  the `--site-*` values, and `tests/clerkAppearance.test.ts` checks their contrast.

### The dark theme in a component's CSS

The `dark` class sits on `<html>`. In a `<style scoped>` block, write:

```css
.dark .card { … }
```

Vue keeps this rule scoped to the component. Do not write `:global(.dark) .card`: Vue compiles it to a bare `.dark`
that styles the whole page. `tests/styles.test.ts` rejects that form.

## Motion

- `data-reveal="up|left|right|scale"` and an optional `data-reveal-delay="ms"` fade an element in as it scrolls into
  view (`composables/useReveal.ts`). Server HTML, visitors without JavaScript and visitors who ask for reduced motion
  see everything at once.
- Page changes cross-fade with the browser's view transitions, 0.28 s; the header stays in place.
- Transitions use `var(--ease-out-soft)`. Under `prefers-reduced-motion` every animation and transition is cut short.

## Focus

Links, buttons and fields get a 2 px ring in `--site-accent` when they are focused from the keyboard
(`:focus-visible`). The rule is in the base layer: a component that draws its own ring keeps it.

## High contrast mode

Windows' high contrast mode (`forced-colors: active`) paints the page in a few system colours: it drops every
`box-shadow` and turns every fill into the page's colour.

- A focus ring drawn with `box-shadow` must keep an outline under it: `outline: 2px solid transparent` in CSS, or
  `outline-hidden` in Tailwind, never `outline: none` or `outline-none`. The outline stays invisible in the normal
  colours; high contrast mode paints it.
- A button with a fill and no border gets `border: 1px solid ButtonText` inside `@media (forced-colors: active)`.
- A state shown by a fill alone, such as the open page in the sidebar, takes `Highlight` and `HighlightText` there.
- Do not tell things apart by colour alone: an empty skill star is an outline there, and on paper.
- A picture made of CSS shapes, like the logo, keeps its colours with `forced-color-adjust: none`.

A visitor who asks for more contrast (`prefers-contrast: more`, without forced colours) gets firmer values of the
`--site-*` tokens in `assets/css/tailwind.css`: change a token there in both blocks.

## Print

Printing the home page, or saving it as a PDF, gives a light CV on three pages: the light colours, every section,
and no header, footer, buttons or form.

- Mark what paper should leave out with `print-hidden`.
- Mark what only paper should show with `print-only`, for example the address behind an icon link.

## Phones

- The header keeps the name on one line: below 900 px the sections, the languages, the dashboard and the sign-out
  move into the menu. From 900 px the bar holds them all, in German and signed in too.
- `theme-color` gives the browser's bar the page's colour, and follows the theme.
- `apple-touch-icon.png` and `site.webmanifest` give a phone an icon for the home screen.

## Checking a change by eye

`npm run test:e2e` covers the rules above: contrast with axe in both themes and on a phone, the focus, high contrast mode,
the print view and the phone header at 320 px. For a look at the pages themselves, run the build (`node .output/server/index.mjs`) and open it
in both themes, at 1440 px and at 390 px.
