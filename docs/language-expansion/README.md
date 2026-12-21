# Language expansion

Investigation notes for adding another language to this app (the three-track language games that ship as `apps/web` on Railway).

**This folder is documentation only.** It does not adapt the app to a new language, change runtime behaviour, or describe a completed migration.

## How to read this

| Doc | What it answers |
|---|---|
| [01 — App overview](./01-app-overview.md) | What the product is, its functions, and how French / Georgian / German differ |
| [02 — Language template](./02-language-template.md) | Every file, config, prompt, voice setting, and UI string a new language needs — with Latin vs non-Latin checklists |
| [03 — Adaptation plan](./03-adaptation-plan.md) | Ordered steps, suggested refactors, and open questions |
| [04 — Voice recognition](./04-voice-recognition.md) | What the app uses today for speech in/out, and realistic streaming STT options |

## How claims were checked

- **Code paths** were read from this repo (source of truth for “what is wired”).
- **External STT/TTS facts** (language lists, latency, pricing) are cited in [04](./04-voice-recognition.md) from vendor docs fetched 2026-12-21.
- **Runtime was not verified.** The app was not started, Railway was not hit, ElevenLabs / Anthropic were not called, and the test suite was not run for this investigation. Anything that would need a live browser, mic, or API key is marked **unverified**.

Root `README.md` still describes the older AI Wargames product. The language games live in the same Next.js app (`apps/web`) and are what `/` and `/home` actually present.
