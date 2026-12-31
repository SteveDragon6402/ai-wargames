# Library reference

Every library from the UI Libraries videos and shorts, with its job, how it installs, how well it fits a shadcn project, and its catch.

Treat each entry as a lead, not a fact. Commands, counts and limits were read from each library's own docs, `llms.txt` and registry JSON on Dec 15 2026. Most were not executed; lines that say "test build" record what happened when one was. These libraries change monthly, so before you run a command, confirm it against the "List what it has" source in the entry. If the two disagree, the live source wins. Prices are left out on purpose; "paid" means check the site.

Read the entry you are about to install from, plus the re-token recipe at the end when its fit is anything other than shadcn tokens. The sourcing order and the exception rules live in `SKILL.md`; this file supplies candidates.

## Contents

- [Fit labels](#fit-labels)
- [Pick by job](#pick-by-job)
- [Foundations](#foundations-one-per-project): shadcn/ui, Base UI, Radix, coss ui, Astryx, BoardUI
- [Specialists](#specialists): Sonner, drawer, cmdk, NumberFlow
- [Domain libraries](#domain-libraries): Beautiful UI, Kokonut UI, affectUI, Dice UI, Tailark, OrbUI
- [Motion layer](#motion-layer): Motion, Animate UI, Motion Primitives, transitions.dev
- [Showpieces](#showpieces): React Bits, Skiper UI, Bencho, Magic UI, Aceternity UI, ShitUI, beUI, ObsidianUI, Originkit, HorizonX
- [Marketplaces and search](#marketplaces-and-search): 21st.dev, Craftwork
- [Design resources outside React](#design-resources-outside-react): Osmo
- [Re-token recipes](#re-token-recipes)

## Fit labels

Each entry says how the library sits next to shadcn/ui.

- **shadcn tokens**: styled with `bg-background`, `text-muted-foreground`, `border-border`. Drops in and follows the theme.
- **literal colors**: installs through the shadcn CLI but is styled with fixed zinc, black and white classes. Re-token after install.
- **own tokens**: ships its own CSS variables. Map them to the project's tokens (recipes at the bottom).
- **own foundation**: a full design system. It replaces shadcn/ui. Never add it to a shadcn project for one component.

## Pick by job

| Job | First choice | Then |
|---|---|---|
| Buttons, inputs, dialogs, menus, tabs, forms | the foundation (shadcn/ui) | coss ui if the project is on it |
| Toast | shadcn `sonner` (Radix base) or `toast` (Base UI base) | |
| Drawer, bottom sheet | shadcn `drawer` | |
| Command menu, quick switcher | shadcn `command` (cmdk) | |
| Number that is the focus (price, balance, timer, stat) | NumberFlow | Motion Primitives animated number |
| OTP field | shadcn `input-otp` | |
| Charts in an app | shadcn `chart` (Recharts) | BoardUI charts when the app is built on BoardUI |
| Dashboard from zero | BoardUI as the foundation | shadcn/ui with `chart`, `sidebar` and blocks |
| KPI and stat cards, chart cards, dashboard layouts | BoardUI on a BoardUI app | shadcn `card` + `chart` + NumberFlow |
| Table, sortable data table | shadcn `table` and its data-table recipe | Dice UI `data-table` |
| Editable data grid, file upload, kanban, tags input, color picker, stepper, timeline | Dice UI | |
| Empty state | the app's existing pattern | shadcn `empty` |
| AI chat: messages, thread scrolling, tool calls, attachments, code blocks | shadcn `message`, `bubble`, `message-scroller`, `trace`, `attachment`, `code-block`, `marker` | Kokonut UI, Beautiful UI |
| Prompt composer: growing text area, attach, model picker, send and stop | shadcn `input-group` (`InputGroupTextarea`, `InputGroupButton`) with `select` or `dropdown-menu` | Kokonut UI `ai-prompt` |
| Reasoning, plans, streaming text effects, voice | Kokonut UI, Beautiful UI | beUI, OrbUI |
| Agent control: autonomy, approvals, checkpoints, handoffs | Compose from the foundation: `card`, `badge`, `field`, `radio-group`, `alert-dialog`, `marker`. affectUI's versions when the user has set up its Pro key and wants them | Skip Beautiful UI's approval card in a shadcn app: it needs its own foundation and button |
| Agent tool calls and working indicator | shadcn `trace`, `spinner` for ordinary rows | affectUI `tool-call-card-clean`, `thinking-loader-clean` (free) for richer states |
| Voice orb, assistant visual | OrbUI | HorizonX drops |
| Landing page sections | Tailark | Magic UI, Aceternity UI |
| Everyday motion on existing components | Animate UI | transitions.dev recipes |
| Text effects, morphing dialog, dock | Motion Primitives | React Bits |
| Animated hero text or background | React Bits | Magic UI, Aceternity UI, Originkit |
| One crafted showpiece section | Skiper UI | Aceternity UI |
| A button, tooltip or delete with a flashy material (liquid metal, hold to confirm) | ShitUI (RareUI) | Magic UI |
| The one interaction people repeat: like, slider, toggle, delete, with drag, fling and sound | Bencho | beUI |
| Drag and drop | dnd kit | Dice UI sortable, kanban |
| Long lists | Virtuoso | |
| Nothing above fits | 21st.dev search | Craftwork catalog |

## Foundations (one per project)

### shadcn/ui
- **Site:** https://ui.shadcn.com
- **Job:** the default foundation. The CLI copies component source into the repo.
- **Start a project:** `npx shadcn@latest init` in an existing app. For a new one, run this from the parent folder (templates `next`, `vite`, `start`, `react-router`, `laravel`, `astro`):
  ```bash
  npx shadcn@latest init -t vite -b base -p nova -n <folder>
  ```
  Ran as written in two test builds on Dec 15 2026. What they hit:
  - The CLI creates `<folder>` itself and stops with `dest already exists` if it is there, even empty.
  - A non-interactive run needs `-p`. Presets are `nova`, `vega`, `maia`, `lyra`, `mira`, `luma`, `sera`, `rhea`. The resulting style is named `base-nova`, but `-p base-nova` is rejected.
  - It takes from seconds to a few minutes, runs `git init` and makes an initial commit of the scaffold, with no flag to skip it. If the user asked for no commits, tell them before you scaffold when they are there. Otherwise scaffold, report that the CLI made one, and leave it for them to drop. Never rewrite refs to hide it.
  - To scaffold with no git at all (one test build, Dec 15 2026): `npm create vite@latest <name> -- --template react-ts --no-interactive`, add Tailwind and the `@` alias, then run `npx shadcn@latest init -b base -p <preset>` inside the folder.
  - `npx shadcn@latest search` prints plain lines (`- @shadcn/toast (ui)`), not JSON.
  - After a failed first run in a folder the scaffold itself just created, add `-f --no-reinstall` or it waits on a prompt. Never force it over a folder that held anything before. If the CLI times out connecting, retry with `NODE_OPTIONS=--dns-result-order=ipv4first`.
- **Primitive layer:** `-b base` (Base UI, the default since July 2026), `-b radix`, or `-b aria` (React Aria). An existing project keeps the one it has. `npx shadcn@latest info --json` reports it; `style` in `components.json` starts with `base-`, `radix-` or `aria-`, and older styles such as `new-york` are Radix.
- **Add:** `npx shadcn@latest add <name>`.
- **Scaffold leftover:** the Vite scaffold's `theme-provider.tsx` binds the `d` key to toggle dark mode. Remove it in any app with text fields.
- **Check first:** `npx shadcn@latest add <name> --dry-run` lists the files it would create, the files it would overwrite and the dependencies. Add `--view` to print the source, which is how you judge a third-party item before it touches the repo. `--diff` shows how far an installed file is from stock.
- **It will offer to overwrite** files that exist, such as a customized `button.tsx`, when the item depends on them. `-y` does not answer that prompt and a non-interactive shell dies on it. Never pass `-o`. Decline with `yes n | npx shadcn@latest add <name> -y`.
- **After install:** recent registry output imports `cn` from a `cn` npm package and icons straight from `lucide-react`. If an existing project has its own `cn` in `@/lib/utils` or an icon module, point the new files at those, and remove the extra package if nothing else imports it. On a fresh scaffold `src/lib/utils.ts` re-exports the `cn` package, so the package is the helper: leave it.
- **List what it has:** `npx shadcn@latest search @shadcn -q "<word>"`, `npx shadcn@latest docs <name>`. Search matches names literally: `-q "chat"` returned only chart items on Dec 15 2026, while `-q "message"` and `-q "code"` found the chat set.
- **Chat set limits** (one test build, Dec 15 2026): `MessageScrollerItem` has no `render` prop, and the scroller owns scroll position, so `scrollIntoView()` from feature code is undone. Call `useMessageScroller().scrollToEnd()`.
- **Sidebar and axe:** `SidebarInset` already renders `<main>`, so do not nest another, and give the sidebar `role="navigation"` or axe reports `landmark-no-duplicate-main` and `region`.
- **Chat components** (in the registry on that date, used in a test build): `message`, `bubble`, `message-scroller`, `trace` for tool calls, `attachment`, `code-block` (brings `shiki`, about 1 MB of JS before splitting), `marker`. Reach for these before a chat library. There is no `suggestion`, `prompt` or `shimmer` item: starter prompts are `empty` plus `button`, and the composer is `input-group`.
- **Chat catches** (a second test build, Dec 15 2026):
  - `trace` needs the stock `collapsible`. With Animate UI's version its panel height jumped from 199px to 3px in one frame, and the dry run gave no warning.
  - `input-group` dims the whole group when any child is disabled (`has-disabled:opacity-50`). A disabled Send button grays out the composer; use `aria-disabled` on it.
  - The Base UI `Toaster` has no position prop. To lift toasts above a bottom composer, pass a `className` through to its viewport in `toast.tsx`.
- **`chart`:** Recharts logs "The width(0) and height(0) of chart should be greater than 0" once per chart unless you pass `initialDimension`.
- **`toggle-group`:** the stock pressed style (`aria-pressed:bg-muted`) is close to invisible on a white card. Give `toggle.tsx` a visible pressed state.
- **axe `region`:** portaled Base UI popups (menu, select, toast viewport) each report one moderate `region` notice. Leave it.
- **`item` and axe:** `ItemGroup` renders `role="list"` while `Item` has no `listitem` role, which axe reports as critical (`aria-required-children`). Give the group `role="group"` or the items `role="listitem"`.
- **Stock `maia` contrast:** the destructive button measures 4.0:1; `oklch(0.53 0.22 27)` passes.
- **Headings:** `CardTitle` and `EmptyTitle` render `div`s, so axe reports `heading-order` and `page-has-heading-one` on a screen with no real heading. Give the screen an `h1` and render titles as headings where they are ones.
- **API docs:** `npx shadcn@latest docs message-scroller` prints no links. Its API is in `node_modules/@shadcn/react/dist/message-scroller/index.d.ts`. Searching `message` does not list `bubble`; search it by name.
- **Stock `nova` contrast.** It fails axe in places before any re-theme: muted text on `bg-muted` (`#737373` on `#f5f5f5`, 4.34, which hits the active sidebar row and `kbd`), the destructive badge 4.0, `AvatarFallback` 4.34, `TraceDescription` (`text-muted-foreground/70`) 2.71, the destructive button 3.82 light and 4.24 dark, and shiki's `github-light` orange 3.48 (`github-light-default` passes). Run axe on a fresh scaffold too.
- **Seen in that build:** the registry's `use-mobile.ts` (it comes with `sidebar`) fails the scaffold's own ESLint rule `react-hooks/set-state-in-effect`; report it, and never disable the rule to hide it. Stock `scroll-area.tsx` failed `tsc` under the Vite template's `noUnusedLocals` (unused `React` import). On Base UI, `DropdownMenuRadioItem` keeps the menu open on select unless you pass `closeOnClick`. `cn` merges a custom font-size class such as `text-chat` as if it were a color and drops the real color class, so keep to the standard `text-sm`/`text-base` names or configure the merge.
- **Third-party registries:** `npx shadcn@latest add @namespace/item`. Namespaces listed at https://ui.shadcn.com/r/registries.json resolve on their own. Any other registry needs an entry under `registries` in `components.json`, for example `"@kokonutui": "https://kokonutui.com/r/{name}.json"`, or pass the full item URL to `add`.
- **MCP:** `npx shadcn@latest mcp init --client claude`, then restart. It reads every registry in `components.json`, so it also covers Magic UI, Aceternity, Animate UI, Tailark and the rest.
- **Stack:** new projects get Tailwind v4 and React 19.
- **What changes with the base:**
  - Base UI projects: `drawer` is Base UI Drawer and `toast` is Base UI Toast.
  - Radix projects: `drawer` wraps Vaul and `sonner` wraps Sonner.
  - `command` wraps cmdk on both.
- **Catch:** choose the preset or theme (Themes section) before building screens, and change at most its accent hue and font.
- **Sizes:** stock buttons and inputs are 32px tall (`h-8`), sized for a dense app. A marketing page needs larger ones; add a size variant to `button.tsx` and `input.tsx` once.
- **Links that look like buttons:** `<Button render={<a/>}>` and `SheetClose render={<a/>}` on Base UI give the anchor `role="button"`. For navigation use `<a className={buttonVariants()}>` so it stays a link. Inside a sheet that means controlling `open` yourself and closing it in the link's `onClick`.

### Base UI
- **Site:** https://base-ui.com. **List what it has:** https://base-ui.com/llms.txt
- **Job:** unstyled accessible primitives. shadcn's default layer.
- **Install:** `npm i @base-ui/react`, import per component (`@base-ui/react/popover`). The old `@base-ui-components/react` name is dead.
- **Use directly** only for a hand-built component that needs behavior shadcn has no wrapper for.

### Radix Primitives
- **Site:** https://www.radix-ui.com/primitives
- **Install:** `npm install radix-ui@latest`, then `import { Popover } from "radix-ui"`. Older projects import `@radix-ui/react-*`; `npx shadcn@latest migrate radix` rewrites them.
- **Use** when the project is already on the Radix base. Never add it to a Base UI project.

### coss ui
- **Site:** https://coss.com/ui. **List what it has:** `npx shadcn@latest search @coss`, https://coss.com/ui/llms.txt
- **Job:** styled components built straight on Base UI, with primitives, pre-assembled "particles" and API-connected "atoms".
- **Install:** new project `npx shadcn@latest init @coss/style`. Single component `npx shadcn@latest add @coss/button`.
- **Fit:** own foundation. Files land at the same `components/ui/<name>.tsx` paths as shadcn with different APIs (`render` instead of `asChild`, `DialogPopup`, `Menu`), so adding it to a stock shadcn project overwrites or collides. Choose it at project start or leave it.

### Astryx (Meta)
- **Site:** https://astryx.atmeta.com. **List what it has:** `npx @astryxdesign/cli component --list`, `npx @astryxdesign/cli search "<query>"`
- **Job:** Meta's open-source design system, 200+ React components on StyleX with its own tokens and `<Theme>` provider. Beta.
- **Install:** `npm install @astryxdesign/core @stylexjs/stylex @astryxdesign/theme-neutral @astryxdesign/cli`, then `npx @astryxdesign/cli init`. Always use the scoped name; bare `npx astryx` is an unrelated package.
- **MCP:** `claude mcp add astryx -- npx @astryxdesign/cli mcp`
- **Fit:** own foundation. Needs React 19. Replaces shadcn; its migration guide says to swap components out, never wrap them.

### BoardUI (dashboards, charts)
- **Site:** https://www.boardui.com. **List what it has:** `npx boardui@latest list`, https://www.boardui.com/llms.txt, https://www.boardui.com/r/registry.json
- **Job:** a design system for dashboards and agent interfaces: about 105 components including 19 charts, all on one token set.
- **Install:** `npx boardui@latest init --yes`, then `npx boardui@latest add <name> --yes`. Keep `--yes` in a non-interactive shell. Its docs say `init` also writes agent rule files (`AGENTS.md`, `.cursor/rules/`). On a new project where BoardUI is the foundation, run it, read the diff, then remove the agent rule files unless the user asked for them, and say so. In an existing app, run it only when the user asked for BoardUI.
- **MCP (free):** `claude mcp add boardui -- npx -y boardui@latest mcp`
- **Stack:** React 19, Tailwind v4, built on `react-aria-components`, written for Next.js.
- **On Vite** (one test build, `boardui@0.5.13`, Dec 15 2026): `init` warned that the project is not Next.js and missed the `@/*` alias in `tsconfig.app.json`, wrote `styles/` and `utils/` to the project root, and `add` needed `-d src`. The build also needed a `postcss.config.mjs` and the `--font-inter` variable set by hand. Blocks import `next/link` and `next/navigation`; replace those.
- **Blocks are heavy.** `add sidebar` brought a 36-file settings modal, team and user menus and a theme toggle. `app-shell` pulls about 50 docs and template files. `data-table` installs a demo with hard-coded rows and raw `<button>` sort headers; use `Table` with React Aria's column sorting. Dry-run every block. On a new project, remove only the additions you have verified unused, checking imports, URLs (`/logo.svg`), file conventions and config.
- **Check these against your must-haves** (same build): `Dropdown` rendered a dialog of plain buttons with no `role="menu"` or arrow keys, `Select` had no error-message slot, and `NavItem` used a literal `text-white` though a token exists. Fix them in the library files and say so. axe also reported contrast failures on the re-themed build, so run it.
- **Telemetry:** the CLI sends anonymous usage data unless `BOARDUI_TELEMETRY_DISABLED=1` is set. Set it.
- **Audit:** the skill's audit treats `components/base`, `application` and `foundations` as BoardUI's only when all three exist, `react-aria-components` is installed and `init` left its rules marker. Otherwise name the folders with `--vendor`.
- **Fit:** own foundation. Its tokens are its own (about 260 variables, none with shadcn names) and so is its primitive layer. Run `init` or add `theme` and `typography` first or components render unstyled.
- **How to use it:** as the foundation of a new dashboard, analytics or admin project, chosen at the start. List what the free tier covers first (`npx boardui@latest list`). If the screens need pieces only the paid tier has, say so and build on shadcn/ui with `chart` instead. In an existing shadcn app, use shadcn `chart` for charts. Bringing BoardUI in there is a migration the user decides, not a component install.
- **Catch:** chart cards, agent components and templates are paid.

## Specialists

Install these through the foundation's wrapper when one exists, so the component arrives styled with the project's tokens.

### Sonner (toasts)
- **Site:** https://sonner.emilkowal.ski
- **Install:** `npx shadcn@latest add sonner` on a Radix-base project. Render `<Toaster />` once in the layout, call `toast("Saved")`.
- **On a Base UI project** shadcn's documented toast is `npx shadcn@latest add toast` (Base UI Toast, `toast.add({...})`). Use whichever library toast the project already has installed. One toast system per app. Base UI's `Toast.Title` renders an `<h2>`, so a global heading font will apply to it unless you scope that rule.
- **Why not hand-build:** stacking, hover-to-expand, swipe to dismiss and enter/exit timing are all easy to get wrong.

### Drawer (Vaul or Base UI Drawer)
- **Install:** `npx shadcn@latest add drawer`. On Radix it wraps Vaul (https://vaul.emilkowal.ski); on Base UI it uses Base UI Drawer, which has swipe to dismiss, snap points and nested drawers.
- **Catch:** Vaul's README says the repo is unmaintained. Keep it where it is already installed; on a new Base UI project take the shadcn `drawer` as it comes.
- The `gestures` skill covers custom drag interactions that no drawer handles.

### cmdk (command menu)
- **Docs:** https://github.com/dip/cmdk (the old cmdk.paco.me address redirects there)
- **Install:** `npx shadcn@latest add command`. It wraps cmdk on both bases.
- **Catch:** cmdk depends on `@radix-ui/react-dialog`, so a Base UI project gets that one Radix package through it. That is expected.
- **Tests:** jsdom lacks `ResizeObserver` and `Element.prototype.scrollIntoView`, and cmdk calls both, so stub them in the test setup. In two test runs on a Radix project (Dec 15 2026), menu tests also slowed to seconds until `Element.matches` was short-circuited for `:popover-open` and `:modal`. Confirm that is the cause before you add it, set it up and restore it inside the tests that need it so other cases keep the real behavior, and check the real overlay behavior in a browser.
- **Accessibility, as installed on that date:** `CommandSeparator` inside `CommandList` failed axe (`aria-required-children`, a separator inside a listbox), and `CommandDialog` rendered its screen-reader header outside `DialogContent`. Run axe on the open palette (use the project's axe tooling, or add `axe-core` without saving it through the repo's package manager, inject it with Playwright, and wait for the open animation to finish or contrast checks misfire) and fix what it reports in the wrapper.

### NumberFlow (animated numbers)
- **Site:** https://number-flow.barvian.me
- **Install:** `npm install @number-flow/react`, then `<NumberFlow value={total} />`. `format` takes `Intl.NumberFormatOptions`; `NumberFlowGroup` syncs several.
- Use when the number is the thing the user is watching: a price, balance, timer or headline stat. A count that changes as a side effect ("12 scripts" under a search box) stays plain text.

### More single-job picks
Emil Kowalski's `pick-ui-library` skill names one library per job. Its picks that are not covered above: `input-otp` for OTP fields, dnd kit for drag and drop, Virtuoso for long lists, Recharts for charts, `next-themes` for theme switching, `cva` for variants, `motion` for animation.

## Domain libraries

### Beautiful UI (AI interfaces)
- **Site:** https://www.beautifului.dev. **List what it has:** https://www.beautifului.dev/r/registry.json
- **Job:** primitives for agent chat: thinking and loading states, streaming text, tool chips, approval cards, task plans, diff tables, prompt bar.
- **Install:** `npx shadcn@latest add https://www.beautifului.dev/r/<name>.json` (no namespace). Add the `foundation` item first and import its CSS where the docs say. Read that CSS for global selectors before you import it. Scope its variables with the recipe at the end, and if it styles bare elements (`body`, `button`, `*`), scope those rules under the same wrapper or pass on the library.
- **Stack:** Next.js App Router, Tailwind v4. No animation library.
- **Fit:** own tokens (`--page`, `--surface`, `--ink`, `--line`, `--accent`). Map them.
- **Catch:** its `registry.json` lists names with empty descriptions, so browse the site to choose. `sidebar-nav` needs a paid icon set (`@central-icons-react` with a license key). Skip it and use the foundation's sidebar. Free, MIT.

### Kokonut UI (AI chat, polished inputs)
- **Site:** https://kokonutui.com. **List what it has:** https://kokonutui.com/llms.txt, https://kokonutui.com/r/registry.json
- **Job:** 100+ free components: chat composers, reasoning, plan and todo views, inputs, cards, buttons.
- **Install:** add `"@kokonutui": "https://kokonutui.com/r/{name}.json"` to `registries`, then `npx shadcn@latest add @kokonutui/<name>`. Its docs also say to add `https://kokonutui.com/r/utils.json` first. That item writes `lib/utils.ts`; skip it when the project already has a `cn` helper, which every shadcn project does. Files land in `components/kokonutui/`.
- **MCP (free):** `claude mcp add --transport http kokonutui https://kokonutui.com/mcp`
- **Stack:** Tailwind v4, `motion`, `lucide-react`.
- **Fit:** literal colors. Almost every component is styled with fixed zinc, black and white. Re-token every one.
- **Catch:** the chat components are whole experiences. `ai-prompt` was 1,159 lines with its own shell, slash menu and a hard-coded assistant icon, and `ai-suggestions` shipped its own composer and demo conversation (read with `--dry-run --view`, Dec 15 2026). In two test builds both were read and passed over for shadcn's chat set. Take Kokonut for a single piece shadcn lacks, such as a reasoning or plan view.

### affectUI (agent control)
- **Site:** https://www.affectui.com. **List what it has:** https://www.affectui.com/llms.txt, https://www.affectui.com/r/registry.json
- **Job:** UI for what an agent may do, is doing, and when it asks first: autonomy dial, approval gates, checkpoints and rewind, agent cursors, handoffs, multi-agent boards.
- **Install:** `npx shadcn@latest add https://www.affectui.com/r/<slug>.json`, or `@affectui/<slug>` with `"@affectui": "https://www.affectui.com/r/{name}.json"`. Many items have a second style at `<slug>-clean`.
- **Stack:** React 19. One `.tsx` per item with its styles inside. No Tailwind, no animation library.
- **Fit:** own tokens (`--aui-ink`, `--aui-surface`, `--aui-border`, `--aui-blue`, `--aui-muted`, `--aui-subtle`, `--aui-purple`). Map them, then search each installed file for literal colors: the tool call card and thinking loader hard-coded their light accent as an `rgba()` value and needed a one-line edit each.
- **Free and paid** (its `llms.txt`, Dec 15 2026): 51 components are free. For agent work that is Tool Call Card, Thinking Loader, Change Summary, Decision Inbox, Message Actions and Text Reveal. Approval Card, Approval Gates, Permission Request, Autonomy Dial, Agent Checkpoints, Rewind Branches, Agent Handoff and Agent Trail are Pro and return 401 without a key. Check for one with `test -n "$AFFECTUI_TOKEN" && echo set`, never print it. With no key, tell the user the Pro option exists and compose those pieces from foundation components.
- **Catch:** `thinking-loader-clean.tsx` fails the scaffold's ESLint as shipped (11 `react-hooks` errors). Fix it in the file, or tell the user before you keep it. Some free items import an icon package they do not declare, so check imports after install.

### Dice UI (the components shadcn lacks)
- **Site:** https://diceui.com. **List what it has:** https://diceui.com/llms.txt, https://diceui.com/r/index.json
- **Job:** data grid, data table, file upload, kanban, sortable, combobox, tags input, mention, masked and phone inputs, color picker, cropper, editor, media player, query builder, stepper, timeline, tour, time picker, rating.
- **Install:** `npx shadcn@latest add @diceui/<name>`. The CLI picks the Base UI or Radix variant from the project's `style`.
- **Fit:** shadcn tokens. Free, MIT. Its own docs say to prefer shadcn's component when shadcn has one.

### Tailark (landing page sections)
- **Site:** https://tailark.com. **List what it has:** https://oss.tailark.com/r/registry.json
- **Job:** marketing blocks and full pages in kits (Dusk, Mist, Veil free; Quartz paid): heroes, features, pricing, testimonials, footers.
- **Install (free):** add `"@tailark-oss": "https://oss.tailark.com/r/{name}.json"` (Radix projects: `https://oss.tailark.com/r/radix/{name}.json`), then `npx shadcn@latest add @tailark-oss/dusk-hero-section-one`.
- **Fit:** mostly shadcn tokens, with literal colors mixed in (`bg-black`, `border-black/5`, `shadow-zinc-300/20`, a fixed `rounded-[2rem]` in the Mist blocks installed on Dec 15 2026). Re-token after install. One kit per site, and keep the project's tokens over the kit's.
- **Best use:** section layout. On Vite with Base UI no Mist block installed intact in a third build, so there read the JSON and compose the section from the foundation. In two test builds every installed block was rewritten and what survived was the structure. Read a block's JSON from the registry for its layout first, and install only the blocks you will keep mostly intact. The pricing blocks have no billing switch; compose that from the foundation's `toggle-group` and NumberFlow.
- **Install the shadcn primitives first** (`button`, `card`, `accordion`, `input`, `label`). Each block depends on the kit's copies of them and offers to overwrite yours; decline every time. The blocks then call variants your files lack (`<Card variant="soft">`, `<Button variant="neutral">`, `asChild` on a Base UI button), so add those variants or rewrite the calls.
- **Expect cleanup outside Next.js.** As installed on Dec 15 2026, Dusk and Mist blocks import `next/link` and `next/image`, reference demo images, and bring real brand logo SVGs and Tailark's own `logo.tsx`. One hero also added `motion`, a media hook and an infinite slider. Dry-run each block, replace the Next imports, and delete what you don't use.
- **Swap the header's menu.** The kit headers (`dusk-hero-section-1-header`, `mist-hero-section-2-header`) ship a raw `<button>` and a hand-rolled open and close with no Escape or focus handling. Keep its layout and use the foundation's `sheet` for the mobile menu.

### OrbUI (voice orbs, assistant visuals)
- **Site:** https://orbui.dev. **List what it has:** https://orbui.dev/llms.txt
- **Job:** animated orbs, agent-state loaders, streaming text and tool-call UI. Orbs are raw WebGL shaders.
- **Install:** copy-paste only, into `components/orbui/<slug>.tsx`, plus its token CSS and `lib/motion.tsx` from the get-started page.
- **Fit:** own tokens, and a risky one. Its `globals.css` sets `--color-*: initial`, which wipes Tailwind's palette and breaks a shadcn theme. Never import its globals whole. Copy the component and the variables it reads, and map those.
- **Catch:** 20 components are free, 160 paid.

## Motion layer

### Motion (the animation library)
- **Site:** https://motion.dev. **Docs for agents:** https://motion.dev/llms.txt
- **Install:** `npm install motion`, then `import { motion } from "motion/react"`. In Next.js App Router add `"use client"` or import from `motion/react-client`.
- **Rule:** one animation library and one version per project. Several libraries below still import `framer-motion` or pin an old `motion`. After installing one of their components, change its import to the one the project already uses (`motion/react` in a new app; an app on `framer-motion` keeps `framer-motion`) and keep the project's version. Skip an optional effect that would force an upgrade.

### Animate UI (motion for the components you already have)
- **Site:** https://animate-ui.com. **List what it has:** https://animate-ui.com/llms.txt
- **Job:** animates the primitives under shadcn components (dialog, menu, tabs, accordion, tooltip, sidebar) by swapping imports, and keeps your styles.
- **Install:** `npm install @animate-ui/react motion`, then `npx @animate-ui/cli@latest animate <component>` for the components you are working on, with `--dry-run` first. `animate all` rewrites every wrapper in the library folder, so run it only when the user asked for app-wide motion.
- **Registry extras:** icons and backgrounds, for example `npx shadcn@latest add @animate-ui/backgrounds-stars`.
- **Stack:** React 19, Node 22.12+ for the CLI, Tailwind 3 or 4. Works on Radix, Base UI and React Aria.
- **Fit:** shadcn tokens. Free. The easiest motion upgrade for an app already on shadcn.
- **Catch:** it swaps imports and removes the CSS animation classes Motion replaces. Read the dry run and then the diff, because customized wrappers change too. If the tree has someone's uncommitted changes in those wrappers, stop and say so; never clean their tree to make room. Skip `drawer` and `toast` on a Base UI project: the dry run removed the swipe-linked transforms that make drag-to-dismiss work. Skip `collapsible` when shadcn `trace` uses it, and `tabs` on a tab bar (it adds a blur and a height glide to every switch).

### Motion Primitives
- **Site:** https://motion-primitives.com. **List what it has:** https://motion-primitives.com/c/registry.json
- **Job:** about 33 small motion components: text effects, animated number, morphing dialog, dock, progressive blur, magnetic, spotlight. Beta.
- **Install:** `npx motion-primitives@latest add text-effect` or `npx shadcn@latest add "https://motion-primitives.com/c/text-effect.json"`.
- **Fit:** literal colors (fixed zinc and gray). Re-token.

### transitions.dev
- **Site:** https://transitions.dev
- **Job:** transition recipes for modals, dropdowns, toasts, tabs and number swaps on one motion-token scale, plus a scanner that scores a codebase's motion.
- **Install:** `npx transitions-dev add --free` writes recipes to `./transitions/`. `npx transitions-agent` scans and scores.
- The `transitions-agent` skill drives the scan and fix flow. `npx transitions-agent@latest --json` is the scan: read-only, free, no account. Hosted fixes change files, need a license key (`TRANSITIONS_AGENT_LICENSE` or `~/.transitions-agent.json`) and the user's go-ahead.
- The recipes also ship as free skills (`npx skills add Jakubantalik/transitions.dev`): `transitions-dev` holds them and `transitions-polish` tunes existing motion to the token scale. This skill does not call them; use a recipe as a library source like any other.
- **Fit:** portable CSS with its own motion tokens (`--duration-quick`, `--ease-out`). No color styling to conflict.

### Motion skills

Emil Kowalski's skills carry the motion judgment. SKILL.md section 2 says when to load each. The user installs them; never install a skill yourself. Read on Dec 15 2026.

- **Emil Kowalski's skills.** https://github.com/emilkowalski/skills (pages at https://aiforui.dev/skills). Install: `npx skills@latest add emilkowalski/skills`, or in Claude Code `/plugin marketplace add emilkowalski/skills` then `/plugin install emil@emilkowalski` (skills then carry an `emil:` prefix). The ones that matter here: `emil-design-eng` (the main rules, mostly animation), `animate` (build one animation with the right curve, duration and properties), `gestures` (drag, swipe, sheets), `choreograph` (several elements moving together), `review-animations` (strict review, user-run), `interrupt-ui` (interrupt every animation halfway and fix the ones that jump), `find-animation-opportunities` and `remove-animations` (what deserves motion and what does not), `animation-performance` (dropped frames). Its `pick-ui-library` covers the same ground as this skill; this skill's lookup order wins.
- `review-animations`, `pick-ui-library`, `prototype`, `learn-taste` and `ask-emil` are user-run only (marked `disable-model-invocation`, which Claude Code enforces). An agent suggests them and never loads them.

## Showpieces

At most one per page, and one across a multi-step flow. Each of these looks like itself until you re-token it.

### React Bits
- **Site:** https://reactbits.dev. **List what it has:** https://reactbits.dev/llms.txt, https://reactbits.dev/r/registry.json
- **Job:** animated text, backgrounds, cursors and effects.
- **Install:** `npx shadcn@latest add @react-bits/<Component>-<JS|TS>-<CSS|TW>`, for example `@react-bits/SplitText-TS-TW`. Names are PascalCase. Match the suffix to the project (TypeScript plus Tailwind is `TS-TW`).
- **Stack:** dependencies vary by component: `gsap`, `ogl`, `three`, `matter-js`, `@react-three/fiber`. Check what a component pulls in before adding a WebGL stack for one headline.
- **Fit:** literal colors. Free; React Bits Pro is separate and paid.
- **Catch (one test build, Dec 15 2026):** the file lands in `src/components/<Name>.tsx`, outside every library folder. Move it to `src/components/reactbits/` and pass `--vendor src/components/reactbits` to the audit. `Topography` fails the `react(refs)` lint rule as shipped (a ref assigned during render; move it into `useLayoutEffect`). Lazy-load a background so it does not delay first paint.
- **Limit:** one showpiece per page. A background and a headline from the same family can count as one moment; stop there.

### Skiper UI
- **Site:** https://skiper-ui.com (browse `/components`; there is no index file)
- **Job:** one-file showpiece components you would expect on an award site: preloaders, scroll reveals, image trails, dynamic island, creative navigation.
- **Install:** `npx shadcn@latest add @skiper-ui/skiper40`. Items are numbered, so find the number on the site first. Lands in `components/ui/skiper-ui/`.
- **Stack:** imports `framer-motion` (switch to the project's animation import); some use `gsap` or `next/link`.
- **Fit:** partial shadcn tokens. Check each one.
- **Catch:** a few are free and need attribution. Most are in a paid pack and return 401 without `SKIPER_LICENSE_KEY`.

### Bencho
- **Site:** https://bencho.dev. **List what it has:** https://bencho.dev/llms.txt, https://bencho.dev/r/registry.json (free blocks)
- **Job:** playful interactions people drag, swipe, hold and fling, many with sound synthesized in the browser. Use it for the one interaction worth remembering: a like, a slider, a delete.
- **Install:** `npx shadcn@latest add https://bencho.dev/r/<name>.json` for the free blocks. Files land in `components/bencho/<block>/` with a shared `bencho-tokens.css`, and the install adds `framer-motion`; point the block's imports at the animation package the project already uses, and remove `framer-motion` once nothing imports it.
- **Fit:** own tokens, all prefixed (`--bencho-ink`, `--bencho-fill-slab`, `--bencho-card`, `--bencho-font-ui`, `--bencho-signal`) and defined at `:root`. Rewrite that file on arrival: map each to a project token and scope it to a wrapper class.
- **Blocks are demos, not controls** (one test build, Dec 15 2026). `like` kept its own count and state with no `pressed` or `onPressedChange`, and `time-scrubber` had no `onChange` or label prop. Budget for adding those props in the block's file before it can hold app state. `time-scrubber` also fails the scaffold's `react-hooks/refs` lint rule as shipped. Fix it in the file, or tell the user before you keep it.
- **Catch:** about 43 blocks are free. The rest and the MCP are paid, and `llms.txt` lists paid blocks too (hold to delete, check key), so confirm a block is in `registry.json` before planning around it. The free delete is `slide-confirm`; for a delete that is hard to trigger by accident, ShitUI's `hold-to-delete` already takes `onConfirm` and a held Space key.

### Magic UI
- **Site:** https://magicui.design. **List what it has:** https://magicui.design/llms.txt, https://magicui.design/r/registry.json
- **Job:** 150+ animated landing-page components made to sit on shadcn: marquee, bento grid, beams, text animations, globe, device mocks.
- **Install:** `npx shadcn@latest add @magicui/<name>`.
- **MCP:** `npx @magicuidesign/cli@latest install claude`
- **Fit:** mixed. Some use shadcn tokens, some literal neutrals. Free, MIT; Pro templates are paid.
- **Catch:** `orbiting-circles` sets a CSS variable named `--radius` inline and in its keyframes, which overrides shadcn's `--radius` token for everything inside it. Rename it (`--orbit-radius`). Check any showpiece for variable names that match theme tokens.

### Aceternity UI
- **Site:** https://ui.aceternity.com. **List what it has:** `npx shadcn@latest search @aceternity -q "<word>"`, https://ui.aceternity.com/llms.txt
- **Job:** landing page effects: 3D cards, background beams, spotlights, marquees, bento grids.
- **Install:** `npx shadcn@latest add @aceternity/<name>` with `"@aceternity": "https://ui.aceternity.com/registry/{name}.json"`.
- **Stack:** `motion`, often `@tabler/icons-react`, sometimes `three`. Swap Tabler icons for the project's icon set.
- **Fit:** literal colors. 100+ components free; blocks and templates paid.

### ShitUI (formerly RareUI)
- **Site:** https://shitui.in. RareUI was renamed, and the `npx rareui add` command from the first video targets the old domain. Use the commands below and check its migration note at https://shitui.in/docs/rareui-is-now-shitui.
- **List what it has:** https://shitui.in/llms.txt, https://shitui.in/r/registry.json
- **Job:** about 22 flashy components: liquid buttons and tooltips, hold-to-delete, OTP input, text effects.
- **Install:** `npx shadcn@latest add @shitui/<name>`. Files land in the project's `ui` folder (seen with `hold-to-delete`, Dec 15 2026), and the install adds `@tabler/icons-react`; swap its icons for the project's set, and remove the package once nothing imports it.
- **Fit:** literal colors. Free; the license asks for attribution.

### beUI
- **Site:** https://beui.dev. **List what it has:** https://beui.dev/llms.txt, https://beui.dev/r/registry.json
- **Job:** 240+ copy-paste components: magnetic buttons, micro-interactions, charts, agent UI, synthesized sounds.
- **Install:** `npx shadcn@latest add @beui/<slug>`. Add its theme once with `npx shadcn@latest add https://beui.dev/r/theme.json`; it adds tokens and changes none of yours.
- **MCP (free):** `claude mcp add --transport http beui https://mcp.beui.dev/mcp`
- **Fit:** shadcn tokens plus a few extras. The easiest showpiece source to keep on-theme.

### ObsidianUI
- **Site:** https://www.obsidianui.dev. **List what it has:** https://www.obsidianui.dev/llms.txt, https://www.obsidianui.dev/r/registry.json
- **Job:** shadcn-style primitives plus showpieces: galleries, marquees, text effects, dashboard shell.
- **Install:** `npx shadcn@latest add "https://www.obsidianui.dev/r/<name>.json"`.
- **Fit:** shadcn tokens on most items. Free, MIT. Built on Radix, so check before adding to a Base UI project.

### Originkit
- **Site:** https://www.originkit.dev. **List what it has:** `npx originkit list`, `npx originkit search <query>`
- **Job:** tunable animated backgrounds (liquid grids, WebGL) plus sections.
- **Install:** `npx originkit add <name>` after `npx originkit login`.
- **Fit:** own styling.
- **Catch:** an account is required and the free tier caps copies per day. `originkit init` writes a `components.json`; never run it in a shadcn project. Use `add --path`.

### HorizonX
- **Site:** https://horizonx.so. **List what it has:** https://horizonx.so/llms.txt
- **Job:** subscription UI kits with Figma files and code, plus shader, orb and texture editors that export React.
- **Install:** five free "Drops" via `npx shadcn@latest add https://horizonx.so/r/<name>.json`. Everything else is downloaded with a membership.
- **Fit:** own styling. Treat it as a source the user buys from; don't plan a build around it unless they have a membership.

## Marketplaces and search

### 21st.dev
- **Site:** https://21st.dev
- **Job:** a marketplace where many design engineers publish components. The place to look when you need one specific thing and no library above has it.
- **Search:** the 21st.dev MCP server when it is connected, one screen, section or component per query. Its tool descriptions give the current calls. Otherwise search the site.
- **Install:** take the component's code from the MCP server or the site and add it as a file. The CLI route (`npx shadcn@latest add` with a 21st registry URL) needs an API key; keep it in an environment variable referenced from `registries` in `components.json`, never pasted into a command or URL.
- **Fit:** varies by author. Take structure and behavior; restyle to the project's tokens.
- **Catch:** the free tier limits installs per day (2 when last checked). Pick before you pull.

### Craftwork components
- **Site:** https://craftwork.design/components
- **Job:** a browsable catalog of about 1,400 React components aggregated from open-source libraries.
- **Install:** copy-paste after sign-in, or its MCP (`npx -y @craftwork-design/wizard@latest`, OAuth).
- Useful for finding which library has a thing. Install from the source library when it is one of the entries above.

## Themes

A new project's theme comes from one of these, never from a palette mixed on the spot. Read on Dec 15 2026; the tweakcn install was dry-run on a `base-nova` Vite project that day and not yet applied in a test build.

- **The user's brand.** Its colors and fonts go into the token file as they are.
- **shadcn presets.** `nova`, `vega`, `maia`, `lyra`, `mira`, `luma`, `sera`, `rhea`, chosen at `init -p <name>`. They differ in radius, density, font and icon set; compare them at https://ui.shadcn.com/create, which also makes a preset code for a custom mix. Change an existing project with `npx shadcn@latest apply <code> --only theme` (or `--only font`).
- **tweakcn theme registry.** 42 complete themes (colors, fonts, radius, shadows, light and dark). List: https://tweakcn.com/r/themes/registry.json. Install: `npx shadcn@latest add https://tweakcn.com/r/themes/<name>.json -y`, with `--dry-run` first. Without `-y` it stops at a confirm prompt and applies nothing. In one test build (`vercel`, Dec 15 2026) it changed only the global CSS file, about 114 variables. It wrote `--font-sans: Geist, sans-serif`, which did not match the installed family name (`'Geist Variable'`), and self-referencing lines such as `--shadow-sm: var(--shadow-sm)` inside `@theme inline`; fix both after install. `modern-minimal`'s blue primary fails contrast under white text, and `vercel`'s `--destructive` fails as text at 3.75:1. Neutral bases that suit most products: `modern-minimal`, `vercel`, `mono`, `graphite`, `clean-slate`, `amber-minimal`, `supabase`, `twitter`, `caffeine`, `darkmatter`. The novelty ones (`cyberpunk`, `retro-arcade`, `candyland`, `claymorphism`, `neo-brutalism`, `doom-64`) are for a brief that asks for that.
- **21st.dev community themes.** Search with the 21st.dev MCP server (`type: theme`), judge by the preview because quality varies, and apply by replacing the `:root` and `.dark` blocks in the global CSS. Skip one that is somebody's brand unless it is the user's.
- **BoardUI** ships its own tokens. Change its brand color through them and leave the rest.

After applying one, load its fonts (a theme names a font and does not install it), check contrast with axe, and adjust at most the accent hue and the font.

## Design resources outside React

### Osmo
- **Site:** https://www.osmo.supply
- A paid membership vault of Webflow and HTML/CSS/JS resources built on GSAP. There is no React package or registry; using one in React means converting it by hand.
- Its license allows building vault resources into end products and restricts redistributing them or stockpiling them for after the membership ends. Check the current agreement and the user's membership before using one, and never publish a vault item as a reusable component.
- For a React project, look for the equivalent in React Bits, Motion Primitives or Skiper UI first.

## Re-token recipes

The target is the project's real tokens. The names below are shadcn's defaults; if the app has restyled shadcn (its own surface classes, its own variables), map to those instead. Read one already-customized component to see them.

**Literal colors (Kokonut, Aceternity, Motion Primitives, React Bits, ShitUI).** In the installed file, replace fixed palette classes with theme classes by purpose. Keep the distinction between page, card and overlay surfaces, and pair every surface with its foreground. Remove a `dark:` twin only after checking the result in both themes.

| Replace | With |
|---|---|
| page background: `bg-white`, `dark:bg-zinc-950`, `dark:bg-black` | `bg-background` |
| raised surface: `bg-white` on a card, `bg-zinc-50`, `dark:bg-zinc-900` | `bg-card text-card-foreground` |
| floating surface: a menu, popover or tooltip | `bg-popover text-popover-foreground` |
| quiet fill: `bg-zinc-100`, `dark:bg-zinc-800` | `bg-muted` |
| `text-black`, `text-zinc-900`, `dark:text-white` | `text-foreground` |
| `text-zinc-500`, `text-neutral-400` | `text-muted-foreground` |
| `border-zinc-200`, `dark:border-zinc-800` | `border-border` |
| a brand-colored action | `bg-primary text-primary-foreground` |
| `rounded-2xl`, `rounded-[20px]` | the project's radius scale |
| a font set in the component | remove it; inherit the project's fonts |

**Own tokens (affectUI, Beautiful UI, Bencho).** Point the library's variables at the project's, scoped to a wrapper class around the imported component. Never alias them at `:root`, where a root alias keeps light values inside a nested dark theme. If the component renders into a portal, put the class on the portal content too.

First check the library's variable names against the project's. Where one collides (Beautiful UI's `--accent` and shadcn's `--accent` mean different things), rename it in the imported files before mapping it. Redefining a shared name inside the wrapper would change every project button and menu nested in it. Read the installed CSS for the real variable list; this is the shape.

```css
.agent-ui {            /* affectUI */
  --aui-ink: var(--foreground);
  --aui-surface: var(--card);
  --aui-border: var(--border);
  --aui-blue: var(--primary);
  --aui-muted: var(--muted-foreground);
}
.ai-chat {             /* Beautiful UI */
  --page: var(--background);
  --surface: var(--card);
  --ink: var(--card-foreground);
  --line: var(--border);
  --chat-accent: var(--primary);   /* was --accent in the imported files */
}
```

**Colors passed as props (canvas and WebGL showpieces).** Some React Bits and Aceternity components take a hex string and parse it in JavaScript, so a class or CSS variable reference will not work. Add a token that holds a plain color value (`--contour: #2f5d50`), read it with `getComputedStyle(document.documentElement).getPropertyValue('--contour')`, and pass that. The color still lives in the token file.

**After any recipe**, put the component next to a foundation Button and Card in the browser, in every theme the app supports. Radius, border weight, font and shadow should match. If the component still looks imported, keep going.
