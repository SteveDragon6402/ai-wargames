---
name: ui-libraries
description: Library-first UI. Use before building or changing visible web UI in a project - a component, page, screen, form, dashboard, landing page, modal, toast, drawer, menu, table, chart, chat or agent interface, responsive or interaction fix - and for requests to make an interface look better, more polished or more professional. Sources every component from the app's own design system or a vetted library (shadcn/ui, Base UI, Radix, Sonner, cmdk, NumberFlow, BoardUI, affectUI, Bencho, RareUI/ShitUI, Beautiful UI, Kokonut UI, Dice UI, Tailark, Animate UI, React Bits, Skiper UI, Magic UI, Aceternity UI, 21st.dev and the rest of the catalog in references/libraries.md), blocks hand-built components unless no library has one, and gives new projects a sourced theme, references, a motion layer checked with Emil Kowalski's motion skills and one standout moment. Skip for backend-only, tooling, copy-only and documentation work.
---

# Library-first UI

AI builds a toast, a dropdown or a drawer from scratch with default styling and broken behavior. A component library carries years of edge cases, and a screen reads as one product when every piece comes from one system. The second failure is the improvised look. Left to choose, a model mixes its own palette, and every app it makes comes out the same: a cream page, one accent on everything, soft rounded cards. So the theme is sourced the way a component is, and section 2 sends each kind of product to the specialist libraries built for it.

**The rule: every piece of UI that does a job comes from the app's design system or a library. You hand-build one only when section 3 allows it, and you say so.**

Judge by the job, whatever the tag, filename or framework. A control, a stateful interaction (open, select, dismiss, drag) or a recognizable block (hero, pricing tier, navbar, card, empty state) needs a source. A `div` with a click handler is a button. A row of clickable spans is tabs. Calling a dropdown a "workspace switcher" does not make it product-specific. Plain text, headings, images and structural containers are free as long as they do none of those jobs. So is an illustration or a product mock drawn inside another block (the fake app window in a hero), as long as nothing in it is interactive. The screen the user asked for is never a mock. Sorting, filtering and validation logic is yours to write; the rule covers what renders.

## Hard stops

- Never hand-build a toast, drawer, dialog, dropdown or menu, tooltip, tabs, combobox, select, command menu or date picker. If no source fits one of these, stop and tell the user before writing it.
- Never add a second foundation or a second styled kit to get one component. Specialist libraries that ship single components (affectUI, Bencho, ShitUI, Kokonut UI) are sources you re-token, not kits.
- Never invent a theme. A new project's colors, type, radius and shadows come from the user's brand or from a designed preset or theme (section 5), which you adjust and never mix from scratch.
- Never skip the standout moment where the product table calls for one and the screen it belongs on is in scope. Never add a screen to hold one.
- Never write a component name, prop or install command from memory.
- Never overwrite a component file the project already has.
- Never hard-code colors, radii or fonts in feature code.
- Never ship a hand-built component without the exception comment and a line in your reply.

When a rule says to ask the user and nobody is there (a background or scheduled run), do the work that does not depend on the answer, leave the blocked job out, and report it. Nobody being there never turns a hard stop into an exception.

## 1. Read the project first

In an existing repo, note the commit you start from (`git rev-parse HEAD`) and any uncommitted changes already in the tree (`git status --short`), so someone else's edits are not counted as yours. If a file you will edit already has uncommitted changes, save `git diff HEAD -- <file>` first (or a copy, if the file is untracked) so you can tell your lines from theirs. Then run the audit from the project root. It prints the foundation, the primitive layer, the library folders and the hand-built UI already there. `<skill-dir>` in the commands below is the folder this file is in.

```bash
python3 <skill-dir>/scripts/audit.py
```

- **The app's own system wins, on every framework.** Find it from the shared component exports, the theme file and the screens next to the one you are changing. A MUI app gets MUI. A Vue app keeps its Vue library. One stray hand-built modal is not a system.
- **Learn the house style.** Open one library file the team has already customized and the theme or surface CSS. Many projects restyle shadcn heavily, and those tokens and classes are the target, not shadcn's defaults.
- **Look at a sibling screen** for density, spacing, control sizes and how empty and error states are done.
- **Collect references before you lay anything out,** for every new screen. Pull two or three with the Mobbin MCP server (shipped apps, searched by screen type) and the 21st.dev MCP server (sections and components), under whatever name your harness gives them (connector, MCP tool, plugin). Where one is missing, fill in from the specialist library's own templates and blocks, and if you could reach nothing, say so. Open the images and look at them; a title tells you nothing. Decide the structure from them: what sits above the fold, the hierarchy, the density, where the eye lands first, and how little color they use. Never take a brand's name, logo, assets or exact palette. Name the references in your reply.
- **Brand-new project?** Pick the foundation from the product table in section 2, read its entry in the reference (stack, setup side effects, what is free), then scaffold and come back to this section. A new React app defaults to shadcn/ui, because its CLI copies source into the repo where you can read and change it. Its entry has the non-interactive command and what it does to the folder (it creates it and makes a git commit of its own). Choose the theme (section 5) and the control sizes before the first screen.
- **No foundation in an existing app?** In an existing app with no clear system, or with two half-installed, ask the user which one to build on. Installing a foundation is a setup decision; never slip it into a component edit.
- **No project at all** (one HTML file, an artifact, an email): nothing can be installed. Get behavior from native elements (`<button>`, `<dialog>`, `<details>`, the `popover` attribute) instead of scripting your own, follow the foundation's token names and component structure so the file can move into a real project, and say in your reply that no library was installed. The hard stops still hold for anything native HTML can't do: tell the user before you script it.

## 2. List the jobs, look each one up, write the manifest

Start from what the product is. Each kind has libraries built for it, and its signature pieces come from them before the general kit. The table's foundation, motion layer and standout moment are for new projects. In an existing app the house style outranks them: references inform layout only, motion matches what the app has (none, if it has none), and a showpiece goes in only when the app already uses that kind of effect or the user asked for one.

| Product | Foundation for a new project | Signature pieces, look here first | Standout moment |
|---|---|---|---|
| Dashboard, analytics, admin | shadcn/ui. BoardUI only on Next.js, and only when its gaps (a menu with no arrow keys, a select with no error slot) do not touch your must-haves | shadcn `chart`, `table`, `sidebar` and `command`. BoardUI charts, stat cards and layouts on a BoardUI project. Dice UI for data grids and kanban. NumberFlow on KPIs | None. The data display carries it: charts, sparklines, deltas, progress |
| AI chat, agent, copilot | shadcn/ui | shadcn's chat set, `trace` included for ordinary tool-call rows. affectUI's free tool call card and thinking loader when the run needs richer states. Approvals, autonomy, checkpoints and handoffs: affectUI's are paid, so use them only when the user has set up its key and wants them, and otherwise compose them from foundation components. Beautiful UI and Kokonut UI for thinking states, plans and prompt bars. OrbUI for voice | The empty or first-run state |
| Landing page, marketing site | shadcn/ui | Tailark sections (built for Next.js and Radix; elsewhere read them for layout and compose from the foundation). Magic UI for bento grids, marquees and device mocks | Exactly one, in or beside the hero: React Bits, Skiper UI, Aceternity UI, ShitUI (RareUI) or Magic UI |
| Consumer app, onboarding, anything with personality | shadcn/ui | Bencho for the interaction people repeat (a like, a slider, a check-off, a toggle). ShitUI for hold-to-delete and liquid buttons. Magic UI for a celebration | One playful interaction per flow |

A specialist's component wins over the foundation's when it does something the foundation's version does not: a chart type, an approval gate, a slider you can fling. It does not win for a plain button. Dry-run it and read the source before you decide. If it brings a composer or shell of its own that fights the app, take the piece you need or pass.

Prefer a source that covers every must-have outright. When the foundation you already chose has a gap (a menu with no arrow keys, a select with no error slot), fix it in its file, since that source is yours now. Add the behavior through the primitive layer's own parts, keep the edit small, keep existing callers working, and list it in your reply. Never script the missing behavior by hand inside the wrapper, and never hand-build a replacement beside it.

Then list every UI job the change needs, with its must-have behavior ("sort control: three options, shows the current one, keyboard reachable"), and find a source for each. Take the first source in this order that covers every must-have. If an earlier source only sort of fits and a later one fits properly, take the one that fits.

1. **The project's own shared components:** the library folder and the design-system exports. Reuse them, and add a variant before adding a component. Installed is not the same as ready: a library file nobody has styled yet still needs the house style. A one-off hand-built widget somewhere else in the app is not a source (section 3).
2. **The product's specialist libraries,** for the signature pieces in the table above, where one beats the foundation's version by the test above. Compare the two before you choose.
3. **The foundation's registry.** Buttons, inputs, dialogs, menus, tabs, tables and the rest of the app. It grows fast and its search is literal, so try several words before concluding it lacks something (`chat` returns charts while `message` finds the chat components).
4. **A single-job library, through the foundation's wrapper** so it arrives on the project's tokens: Sonner or the Base UI toast for toasts, the foundation's `drawer`, cmdk through `command`, NumberFlow for a number that is the focus of attention (a price, balance, timer or stat; an incidental count is text).
5. **Compose it** from components you already sourced, when the job is an arrangement of them (a pricing tier is a Card, a Badge and a Button). Every control inside, and its focus, keyboard, selection and dismissal behavior, still comes from the library.
6. **21st.dev**, for behavior nothing above has. Search it with the 21st.dev MCP server when it is connected, or on the site.
7. **Hand-build it**, under section 3.

`references/libraries.md` has a pick-by-job table and one entry per library. Read the entry you are about to install from, plus the re-token recipe at the end when the entry's fit is anything other than shadcn tokens. Some libraries there are full design systems (coss ui, Astryx, BoardUI). They replace shadcn. Choose one at the start of a project, and never pull one component from them into a shadcn app.

**Motion layer.** A new project gets one from the first screen: Animate UI on the overlays and menus you use (per component, never `animate all`), or Motion Primitives and transitions.dev where Animate UI does not reach. Dry-run each one. Skip any component whose gesture it would break, and anything people switch many times a day, such as a tab bar, which should change instantly. A full design system such as BoardUI ships its own motion; use that and add nothing. In an existing app, match the motion it already has.

**Motion skills.** Libraries supply the components. The judgment about motion (which easing, how long, what moves, what stays still) comes from Emil Kowalski's skills, when they are installed and your harness lists them among its skills. Load `emil-design-eng` before you add or tune any animation, and use its review table on the finished screen. Load `animate` to build one animation from scratch, `choreograph` when several elements move together, `gestures` before anything the user drags, swipes, flings or holds, and `interrupt-ui` on overlays that open and close. `review-animations` is meant to be run by the user, and some harnesses will not let an agent load it, so suggest it in your reply.

A motion skill never makes a hand-build eligible. If one tells you to build a drawer or a toast, or names a different library for it, the lookup order above still decides where it comes from. If they are not installed, follow the motion rule in section 5 and say in your reply that no motion skill ran; the reference has the install line for the user. Never install a skill yourself.

**Standout moment.** The table says where one belongs. It gets a row in the manifest like any other job, it comes from a showpiece library, and there is at most one per page (a multi-step flow gets one across its steps). A second one cancels the first.

**Confirm before you commit to a source.** These libraries change monthly and many are newer than your training data. One call shows the files an item creates, the files it would overwrite and its dependencies:

```bash
npx shadcn@latest add <name> --dry-run
```

For other libraries use their registry index, `llms.txt` or MCP server, listed in each entry.

**Then write the manifest**, one row per job. Draft it, run the dry runs, correct it, and show it before you write code when the user is in the loop. It goes in your final reply either way.

| Job | Source | How it gets in |
|---|---|---|
| Row actions | project `DropdownMenu` | already in `components/ui` |
| Delete confirmation | shadcn `alert-dialog` | `npx shadcn@latest add alert-dialog` |
| Quick switcher | shadcn `command` (cmdk) | `npx shadcn@latest add command`. Dry run: 4 new files, 2 overwrites to decline |
| Upload area | Dice UI `file-upload` | `npx shadcn@latest add @diceui/file-upload` |
| Match count | plain text | no component |

A job with no row does not go in the code.

## 3. When nothing exists

You may hand-build only when all three are true:

- The behavior is needed for what the user asked.
- You searched the project, the foundation's registry, the matching specialist or domain library and 21st.dev. For each one you can state what you searched for and either the closest candidate and what it lacks, or that nothing came up. A source you could not reach is a search you have not done: say so, and never hand-build a hard-stop widget on an incomplete search. That record goes in your reply with the exception.
- Variants and composition can't deliver it.

None of these count: it's simpler to write, you only need a small one, you'd rather not add a dependency, the default look is wrong (restyle it), the docs were slow, the component has a product-specific name, or it is behind a paywall. For a paid component, tell the user and use the closest free one that still covers the must-haves. If none does, compose it from the foundation's components (lookup step 5), keeping every must-have, and say which paid component would replace it. A paywall never makes a hand-build eligible by itself; the three conditions above still decide. Never rebuild a paid component from its demo.

A hand-built component:

- Starts with the exception comment as the first line of its file (only a `"use client"` line may come before it), in this shape: what it is, a semicolon, then `checked` and where you looked. The audit reads it and rejects anything looser. One component per file.
  ```tsx
  // ui-libraries: hand-built - seat map picker; checked shadcn registry, Dice UI, 21st.dev
  ```
- Gets its behavior from the project's primitive layer (Base UI, Radix or React Aria) when it is interactive, so focus, keyboard and ARIA come from the primitive.
- Uses the project's tokens only and matches the radius, spacing, type and motion of its neighbors.
- Lives beside the feature that uses it, never in the library folder.
- Covers only the missing behavior. Buttons and menus inside it still come from the library.

**Old hand-built UI in a file you touch.** It is not a source for new work, and you don't add a second system next to it either. If your change needs one more use of what is already there (one more message through the screen's hand-rolled toast), use it as it is, add no features to it, and tell the user it should move to the library. If your change would have to extend it, stop and ask whether to migrate first. Leave unrelated legacy widgets alone.

## 4. Install without wrecking the project

- Use the repo's package manager and the library's CLI or registry, so the source lands in the repo. In an existing app install the manifest's items one at a time. On a fresh scaffold with nothing to overwrite, one `add` with every name is fine. The dry run shows what else an item brings. Extra component files are fine; list them. Read anything that would change global CSS, the Tailwind or build config, or an existing file before you accept it, and check the entry's license line (some ask for attribution).
- **Never overwrite.** `add` offers to replace files that exist, including a customized `button.tsx`, and `-y` does not answer that prompt. Skip `-o`. In a non-interactive shell decline with `yes n | npx shadcn@latest add <name> -y`.
- **Read the diff after every install**, `package.json` included. Registry output can bring a second class-merge helper, a second icon package or a different import path than the project uses. In an existing app, point the new files at its own helper and icon module, and remove a package the install added only when nothing else imports it.
- **Out of scope unless the user asked:** initializing a foundation in an existing app, migrations, bulk rewrites such as `animate all`, CLI steps that write agent rules, skills or MCP config, and anything that needs a license key. When a new project's foundation `init` writes agent rule files anyway (BoardUI's does), remove them afterwards and say so. Keys go in environment variables, never in a command or URL.
- Run the project's build and tests. New primitives sometimes need test-environment stubs; the reference notes the known ones. If a registry file fails the project's lint as shipped, fix it in the file. If the fix is not small, choose another source, or tell the user before you keep it. Never disable the rule or exclude the file to get a clean run.

## 5. Make it one system

- **Match the house style on every file you added,** foundation components included. A fresh install arrives in the stock look. Restyle it to the customized components next to it before using it.
- **One of each** among direct dependencies: foundation, primitive layer, icon set, animation library, class helper. A package another library pulls in for itself is fine (cmdk brings one Radix package). New files use the animation import the app already uses.
- **Keep the existing theme.**
- **On a new project the theme is sourced, like a component.** Take the first that applies: the user's brand; one of the foundation's own designed presets; a published theme from a theme registry. The reference's Themes section has the commands. Choose one built on a true neutral unless the brief asks for character, change at most the accent hue, the font and any token that fails a contrast check, add status tokens (success, warning) if it has none, and give it a row in the manifest. The library's designed look is the baseline. You choose and adjust; you do not repaint.
- **Never fight the theme per instance.** If ten buttons need the same override, change the token or add a variant. Stock control sizes suit a dense app; a marketing page gets a larger size variant on Button and Input, added once.
- **Re-token third-party components.** Most arrive with fixed zinc and white classes or variables of their own and look imported until those are mapped to the project's tokens. Map colors, radius and font, and leave proportions, spacing and motion alone: that craft is why you chose it. A block you would have to rebuild to make fit is the wrong block. The reference marks each library's fit and ends with the recipes.
- **Compose like the rest of the app.** At most one primary action per view. Spacing, control heights, icon size and type roles come from the sibling screen. Give each control the states that apply to it: hover, focus, disabled and loading, plus empty and error where the view can reach them.
- **Motion explains a state change** and respects reduced motion. Overlays enter and leave, lists reflow, focus numbers roll. Nothing loops except the standout moment and a progress indicator while something is running.
- **The generated look.** A new screen fails if it shows any of these. Each is what a model reaches for when it improvises, and all of them turned up in this skill's own test builds:
  - A page tinted toward the accent (cream, peach, mint), unless the chosen theme was designed around one. Use white, near-white or near-black.
  - The accent on everything. It marks the primary action and the one state that must be noticed. Selection, hover and progress use the foreground color, weight or a border.
  - Glow rings, colored shadows or tinted fills around selected items.
  - Everything in a rounded, shadowed card, and cards inside cards. A list is rows with dividers. Group with space first, a border second, a card last.
  - One large radius on every element. Controls take the theme's radius; pills are for chips and toggles.
  - An icon in a tinted circle on every row, or an uppercase letter-spaced label over every section.
  - A serif display heading over a sans body as the whole personality.
  - The same fact shown twice (a progress card above the list it counts).
  - Everything the same size. One element per screen is clearly the largest, and the eye lands there first.
- **A new screen clears this bar before you call it done:**
  - The theme has a source and a row in the manifest.
  - Nothing from the generated look.
  - Surfaces have depth. Page, card and overlay read as different layers, through neutral tone, border or shadow.
  - Content looks real: in a demo or mock, plausible names and numbers and a long title somewhere; a product visual on a marketing page. In a real app, show only data the app has.
  - Data is drawn where there is data. A KPI with history gets a trend beside it, a quota a bar, a table status you can scan.
  - The standout moment is in place where the table calls for one.
  - Next to your references, yours has as clear a focal point and as much structure. If it reads flatter, add hierarchy and depth, never filler.

## 6. Check the result

```bash
python3 <skill-dir>/scripts/audit.py --changed --base <commit you started from>
```

It reports only lines you changed, plus new files: raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` and `<label>` outside the library folders, click handlers on `div`s, hand-rolled widgets (`role="dialog"`, `role="menu"`, `aria-modal`), primitives imported straight into feature code, and off-token styles (hex colors, fixed neutrals, arbitrary radii and fonts). It also lists new and edited library files, and counts older findings on lines you left alone. On a brand-new project, run it on the whole project (that run lists no changed library files, so take those from your own diff). If library source sits in a folder the audit does not list as a library folder, name it with `--vendor <folder>`. Without git in an existing one, pass the paths you touched.

Fix each finding on lines you wrote, or declare the exception if section 3 allows it. If a finding is a false positive, leave the code alone and say so in your reply. Leave findings in someone else's uncommitted edits alone. Exit 0 means no pattern matched in the scanned lines, exit 1 means findings, and exit 2 means the audit did not run, so report the change as unchecked. It is a text scan that trusts the library folders, so it can't see a div-only widget or an unstyled install. Reconcile the diff against the manifest yourself: every new control traces to a row.

Then run the `emil-design-eng` review from section 2 on the finished screen. Apply its findings to lines you wrote, and on a new project to the foundation's files as well: there it may change easing and duration, never what a component does.

Then look at it. On a new screen, put your screenshot beside the reference images, write down three concrete differences in hierarchy, color use and density, fix them, and look again. Check the generated-look list against the screenshot, never against the code. Render the screen at a narrow and a wide width with realistic long content, next to a sibling screen, and check alignment, wrapping, overflow, contrast, a visible focus ring, focus returning to the trigger when an overlay closes, and the states you added, in each theme the app supports. Run axe on the main screen and on each open overlay when you can (the reference has the method); a library's stock colors can fail contrast once you re-theme them. Use the preview or browser tools when they are available. Without a dev server, build the app, serve the output folder with the project's preview command or any static server, and screenshot it with the project's Playwright or headless Chrome. Fix what looks imported.

Your reply ends with the final manifest, the theme's source, the references you used, which motion skills ran, any declared exceptions, the library files you edited, older findings you left in place, and which views you looked at.

## Other stacks

The libraries in the reference are React. On Vue, Svelte or anything else, the app's existing system still wins and the process is the same. If the app has none, section 1 applies: ask before installing one. shadcn has community ports for Vue and Svelte; confirm the current name and commands in the port's docs before you propose it. The audit reads `.vue`, `.svelte` and `.astro` files with the same rules and less precision, so review templates by hand as well.
