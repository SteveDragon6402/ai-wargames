# Design system — AI Wargames / Language Games

Visual identity for this repo, drawn from the shipped UI in `apps/web` (`app/globals.css`, `app/fonts/fonts.ts`, `tailwind.config.js`, track CSS, and `components/ui`). Agents must follow this document before inventing new colours, type, or chrome.

**Product surface:** interactive language immersion (French Le Séjour / Épicerie, Spanish La Estancia, Georgian Tourist Mode, Leipzig Die Querschrift, Rhine Der Aufenthalt) plus campaign/map chrome. The global shell reads as a campaign table — oak, parchment, wax, iron — not a SaaS dashboard.

---

## Colours (named tokens)

Values are HSL channels unless noted. Prefer CSS variables / Tailwind semantic tokens over raw hex.

### Global shell (`:root` in `globals.css`)

| Token | Channels / value | Role |
| --- | --- | --- |
| `background` | `30 22% 7%` | Near-black warm oak canvas |
| `foreground` | `38 42% 88%` | Parchment ink |
| `card` | `30 24% 10%` | Raised surface |
| `card-foreground` | `38 42% 88%` | Card text |
| `popover` | `30 22% 9%` | Overlay surface |
| `popover-foreground` | `38 42% 88%` | Overlay text |
| `primary` | `40 47% 56%` | Wax / brass gold accent |
| `primary-foreground` | `30 22% 10%` | Text on gold |
| `secondary` | `30 18% 16%` | Quiet secondary fill |
| `secondary-foreground` | `38 30% 80%` | Secondary text |
| `muted` | `30 16% 14%` | Muted fill |
| `muted-foreground` | `32 14% 58%` | Dim labels / helper text |
| `accent` | `30 18% 18%` | Soft accent fill |
| `accent-foreground` | `38 42% 88%` | Accent text |
| `destructive` | `8 52% 42%` | Danger / remove |
| `destructive-foreground` | `38 42% 92%` | Text on destructive |
| `border` / `input` | `30 16% 18%` | Hairline iron borders |
| `ring` | `40 47% 56%` | Focus ring (matches primary) |

**Aliases already in CSS:** `--color-bg`, `--color-surface`, `--color-border`, `--color-border-dim`, `--color-primary`, `--color-primary-soft` (`40 52% 66%`), `--color-primary-deep` (`40 42% 42%`), `--color-ink`, `--color-ink-strong`, `--color-body`, `--color-mute`.

### Faction / status

| Token | Channels | Role |
| --- | --- | --- |
| `north` | `205 38% 54%` | Cool faction (Rohan alias) |
| `north-deep` | `205 48% 18%` | Deep cool |
| `west` | `8 48% 52%` | Warm faction (Isengard alias) |
| `west-deep` | `8 52% 14%` | Deep warm |
| `good` | `142 38% 48%` | Success / healthy |
| `warn` | `40 47% 56%` | Warning / contested (same hue as primary) |
| `bad` | `8 58% 52%` | Failure / danger |

### Canvas atmosphere

Body background is not flat: a soft warm radial highlight over a vertical oak gradient (`globals.css` `body`). Keep that material feel; do not replace with a solid `#000` or cool gray void.

### Track palettes (scoped — do not leak into the global shell)

**Épicerie / Séjour wood-and-paper** (`epicerie.css`): `--ep-night`, `--ep-walnut`, `--ep-wood`, `--ep-wood-light`, `--ep-wood-dark`, `--ep-paper`, `--ep-paper-shade`, `--ep-ink`, `--ep-ink-soft`, `--ep-sage`, `--ep-sage-deep`, `--ep-brass`, `--ep-terracotta`, `--ep-cream`. Cream/paper appears *inside* the French track as in-world props (notebooks, receipts), not as the app-wide page background.

**Merc / life-book** (`globals.css` `.merc-page`): OKLCH wood desk — `--merc-bg`, `--merc-raise`, `--merc-field`, `--merc-text`, `--merc-muted`, `--merc-line`, `--merc-red`, `--merc-red-deep`, `--merc-map`, plus ground variants for village / city / woods.

When editing a track, extend that track’s tokens. Do not invent a third global palette.

---

## Typography

Self-hosted via `next/font/local` in `app/fonts/fonts.ts`.

| Role | Family | CSS variable | Notes |
| --- | --- | --- | --- |
| UI sans | Inter | `--font-sans` | Default body / chrome |
| Display / narrative | Cormorant Garamond | `--font-display` | `.font-narrative` — italic Georgia fallback |
| Mono | JetBrains Mono | `--font-mono` | Code, data, map chrome |
| Track display | Fraunces | `--font-ep-display` | Épicerie / Georgia headings |
| Track body | Lora | `--font-ep-body` | Immersion prose |
| Track hand | Caveat | `--font-ep-hand` | Handwritten notebook moments |
| Book / gothic | `--font-book` / `--font-gothic` | Merc life-book surfaces (Georgia fallbacks) |

**Rules**

- Keep Inter for dense UI chrome; put personality in Cormorant / Fraunces / Lora where the product already does.
- Do not swap the whole app to a new “tasteful” stack without updating this file.
- Prefer tight display tracking already implied by marketing/narrative headings; avoid all-caps eyebrow labels as decoration.

---

## Spacing

Use Tailwind’s default spacing scale. Patterns already in use:

| Intent | Typical classes |
| --- | --- |
| Tight control padding | `px-3 py-1`, `px-4 py-2` |
| Section gaps | `gap-2` … `gap-8`, life-book `2rem` / `3rem` spreads |
| Page gutters | `1.5rem` side padding on book layouts; safe-area insets on `body` |
| Tap targets | `.tap-target` and Épicerie buttons — **min 44×44px** |

Mobile: inputs stay `font-size: 16px` to avoid iOS zoom; composers use `.chat-composer` with keyboard inset.

---

## Radius

| Token | Value |
| --- | --- |
| `--radius` | `0.3rem` (≈ 4.8px) — deliberately tight, iron-edged |
| `rounded-lg` | `var(--radius)` |
| `rounded-md` | `calc(var(--radius) - 2px)` |
| `rounded-sm` | `calc(var(--radius) - 4px)` |

Épicerie primary actions may use full pills (`border-radius: 999px`) inside that track only. Prefer the global tight radius for shell / shadcn controls. Avoid large soft “card app” radii (12–24px) on the campaign shell.

---

## Motion

Existing motion is sparse and purposeful:

- Accordion open/close: `0.2s ease-out`
- Map march dash: `1.4s linear` on animated edges
- Life-book draw / rise: ~1.4–1.8s ease; wait spinner `1.05s`
- Épicerie button press: ~150ms colour / transform
- Life choice hover/active: `160ms ease-out`

**Rules**

- Gate decorative motion behind `prefers-reduced-motion: no-preference` (already done for life-book, map edges, Georgia, Séjour).
- Under `prefers-reduced-motion: reduce`, snap to end states (no dash march, no stroke draw).
- Do not add entrance fade-slide on every section or hover lift on every card.
- Prefer transform/opacity; keep durations short for frequent UI.

---

## Component conventions

**Foundation:** Radix + shadcn-style primitives in `apps/web/components/ui/` (`button`, `input`, `dialog`, `dropdown-menu`, `tabs`, `tooltip`, `popover`, `scroll-area`, `separator`, `badge`, `accordion`, `hint`, `hold-tip`).

**Rules**

1. Prefer extending an existing `components/ui` primitive or track component before hand-rolling a control.
2. Buttons use CVA variants (`default`, `destructive`, `outline`, `secondary`, `ghost`, `link`) with `focus-visible:ring-1 focus-visible:ring-ring`.
3. Visible focus is mandatory — shell uses ring tokens; Épicerie uses a 3px brass outline.
4. Tooltips use a deliberate delay (`TooltipProvider delayDuration={480}` in root layout).
5. Game chrome uses `.game-shell` / `.game-scroll` / `.game-map` — full-viewport column, no nested scroll traps without care.
6. Cards are surfaces for interaction or map nodes, not a default marketing grid. Prefer borders + material backgrounds over multi-layer shadows.
7. Keep layouts responsive; home and track hubs must work on narrow phones with safe-area padding.

---

## What to avoid

These patterns fight this product’s identity and read as generic AI UI:

- Default Inter-only pages with no display/serif voice where narrative belongs
- Indigo / purple gradients, neon glow, glassmorphism stacks
- Warm cream page backgrounds with a high-contrast serif + terracotta accent as the *global* look (cream/paper is an Épicerie in-world material, not the app shell)
- All-caps eyebrow labels, numbered `01 / 02 / 03` markers used as decoration
- Card-grid marketing templates, floating badge stickers on heroes, pill clusters / stat strips
- Huge rounded-full chrome on the campaign shell
- Hand-rolled dialogs, toasts, dropdowns, or drawers when `components/ui` (or a vetted library via the ui-libraries skill) already covers the job
- Motion on high-frequency actions (command toggles, every hover) or ignoring `prefers-reduced-motion`

When Impeccable or frontend-design conflict with a token in this file, **this file wins** for colour, type, radius, and material.
