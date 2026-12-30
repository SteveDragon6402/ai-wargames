# Agent instructions

## UI / UX work

Before any change that affects visible UI (pages, layouts, components, CSS, motion):

1. Read [`DESIGN.md`](./DESIGN.md) and match this project’s tokens, type, radius, motion, and component conventions.
2. Use the **frontend-design** skill (`.cursor/skills/frontend-design` or `.claude/skills/frontend-design`) for distinctive layout and visual direction — still constrained by `DESIGN.md`.
3. Use **Impeccable** (`.cursor/skills/impeccable`) to critique, audit, and polish; do not ship generic “AI slop” patterns called out there or in `DESIGN.md`.
4. Use Emil Kowalski’s skills for motion and interaction polish — especially **emil-design-eng**, **improve-animations**, **choreograph**, **gestures**, and **animation-vocabulary**. Prefer their easing/duration guidance; always respect `prefers-reduced-motion`.
5. Use **ui-libraries** so controls come from this repo’s `apps/web/components/ui` (and track components) first, then vetted libraries — not one-off hand-rolled dialogs, menus, or toasts.
6. Keep UI responsive (phone → desktop), with visible focus states on interactive elements.

Skills are vendored under `.cursor/skills/<name>/` and mirrored at `.claude/skills/<name>/` (symlinks). Helper scripts and licences live beside each `SKILL.md`.

Configuration and docs for these skills do not by themselves authorize restyling the product; follow the user’s request and `DESIGN.md` when changing visuals.
