# Vendored agent skills (UI / design)

Official skill packages copied into this repo so Cursor, Claude Code, Codex, and other agents share the same guidance.

| Skill | Upstream | Licence |
| --- | --- | --- |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Apache-2.0 (`LICENSE.txt`) |
| `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (`plugin/skills/impeccable`) | Apache-2.0 |
| Emil Kowalski skills (`emil-design-eng`, `improve-animations`, …) | [emilkowalski/skills](https://github.com/emilkowalski/skills) | MIT |
| `ui-libraries` | [griffinwooldridge/ui-libraries](https://github.com/griffinwooldridge/ui-libraries) | MIT |

`.claude/skills/*` symlinks to these folders.

**Not vendored (out of scope for this web app):** Emil’s `animate-expo`, `write-swift`, `mobile-native`, `ask-sonner`. Re-add from upstream if needed.

Project visual identity: root [`DESIGN.md`](../../DESIGN.md). Agent entrypoint: [`AGENTS.md`](../../AGENTS.md).
