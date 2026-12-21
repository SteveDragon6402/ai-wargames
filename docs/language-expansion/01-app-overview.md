# App overview

What this product is, what it can do, and how the three language modules differ.

**Verification:** descriptions below come from source. Live routes, TTS quality, and LLM behaviour were **not** exercised in a browser or against Railway for this write-up.

---

## 1. What the app is

A **multi-track language-learning web app** deployed as the Railway `web` service (`apps/web`, Next.js 15). After invite/Google/email sign-in, the learner lands on `/home` and picks one of three **equal-weight games** on the same account:

| Menu card | Track id | Language | Hub | Length (metadata) |
|---|---|---|---|---|
| Le Séjour | `sejour` | French | `/course` | 28 days |
| Tourist Mode — Georgia | `georgia` | Georgian | `/georgia` | 18 days |
| Die Querschrift | `deutsch` | German | `/deutsch` | 7 days |

Source: `apps/web/lib/tracks.ts`, `apps/web/app/home/page.tsx`.

The three tracks share:

- Session cookie `sejour_session` (HMAC via `AUTH_SECRET`)
- Invite codes and `/admin`
- One JSON user bundle in Postgres table `sejour_app_store` (or file fallback `french_game.json`)
- `/api/save?game=…` and `/api/track`
- Anthropic Claude for NPC / teacher calls (`apps/web/lib/anthropic.ts`), with optional OpenRouter / Mistral / Groq / local OpenAI-compatible fallbacks

They do **not** share a language plugin. Each track is a separate App Router tree, save schema, prompt set, and (where implemented) voice pipeline.

The repo root still documents a Lord of the Rings wargame (`README.md`, `DESIGN.md`, `docs/GAME_DESIGN.md`). `railway.toml` currently starts only the Next.js `web` service. Worker/Redis/wargame env vars in `.env.example` look leftover. **Whether a wargame still deploys anywhere was not verified.**

---

## 2. Shared functions (account layer)

These apply to every track.

### Sign-in and access

- `/` — “Le Séjour / Saint-Aubin” branded login: invite code, Google OAuth, email+invite, admin toggle.
- New students need a valid invite (`SEJOUR2026` and `BONJOUR` are seeded in code).
- Signed-in users are sent to `/home`.
- `apps/web/middleware.ts` requires `sejour_session` except `/`, `/api/auth/*`, `/api/invite/*`, `/api/health`, and static prefixes `/sejour/`, `/epicerie/`, `/georgia/`, `/deutsch/`.
- In `NODE_ENV=development`, immersion pages and their APIs also skip the cookie check. `/course` and `/home` always need a session.

**Unverified:** Google OAuth and invite redemption on the live Railway domain.

### Persistence

- Per-user JSON blob: course state, vocab SRS, errors, teacher notes, exams, and `saves.{sejour,epicerie,georgia,deutsch}`.
- `GameId` in `apps/web/lib/db.ts`: `"sejour" | "epicerie" | "georgia" | "deutsch"`.
- Each game also mirrors to `localStorage` (`sejour:v2`, `georgia:v1`, `deutsch:v1`, `epicerie:v1`) and a merge helper prefers the richer of local vs server.

### Admin

- `/admin` for emails in `ADMIN_EMAILS` or password login via `ADMIN_PASSWORD`.
- Invite generation, student dossiers (French course day/streak/notes are the richest view).

**Unverified:** admin UI against a populated production database.

### What the learner never gets (any track)

- **No speech-to-text.** A repo-wide search of `apps/web` finds no `SpeechRecognition`, `webkitSpeechRecognition`, `getUserMedia`, `MediaRecorder`, or microphone capture. The learner **types** (plus pointing/gestures on French/Georgian shop scenes).
- **No streaming LLM tokens.** Talk routes wait for a tool call (`speak` / `sms_reply`) then return JSON.

---

## 3. French — Le Séjour (+ course + épicerie engine)

**Product (as coded):** 28-day A1 stay in Saint-Aubin-sur-Loire with Madame Rousseau. Morning grammar, then a village errand, then evening vocab SRS, then a weekly paper on days 7/14/21/28.

Hub copy: “Morning, one lesson, then the village.” Menu tagline: “Four weeks in Saint-Aubin with Madame Rousseau.” Sejour layout metadata still says “A week in Saint-Aubin” — stale vs the 28-day track.

### Functions

| Surface | Route | Role |
|---|---|---|
| Day hub | `/course` | Calendar, “Start the day”, exam gate |
| Grammar | `/course/grammar` | 28 daily lessons, 70% pass bar |
| Village | `/sejour` | Immersion conversations |
| Vocab | `/course/vocab` | Leitner SRS; locked until grammar + village |
| Exam | `/course/exam?kind=wN` | Weekly paper (listening/reading/language/writing) |
| Placement | `/course/placement` | Implemented but **not linked** from hub/home |
| Grocery page | `/epicerie` | **Redirects to `/home`** |

The grocer is still playable **inside** the village (`ShopDay` → `/api/epicerie/shopkeeper`). Standalone `Epicerie.tsx` is unused.

### Pedagogy (code, not a live playthrough)

- Hidden Teacher bot (`apps/web/lib/teacher`) plans the day, injects NPC notes, logs errors/facts.
- Skills 0–4; listening credit is capped if the learner reads NPC text (`listening` / `readText` on the stay save).
- Madame may mix English; village staff mostly do not. Gérard is instructed not to understand English.
- `looksFrench()` (`apps/web/app/epicerie/lib/french.ts`) refuses English on several composer/hear paths (“That's not French.”).
- Village complete requires at least one French utterance (`/api/course/sejour/complete` returns 409 otherwise).

### Places and calendar

Places: boulangerie, épicerie, supermarché, bistro, auberge, speed-friending. Outings: parc, cinéma, sport. Events: family (min day 17), sick/pharmacy (min day 24). Calendar unlocks in `course/content/plan.ts`; skill gates in `sejour/world/gates.ts`.

### Data

- **Course:** `CourseState` in the user bundle (day 1–28, streak, dayPlans with grammar/sejour/vocab/exam timestamps, unlocked places).
- **Village save:** `sejour:v2` — phrases, notebooks, wallet coins, assessments, gates, listening mode, errand, drill.
- **Vocab:** `{ fr, en, article?, domain, week, core }`, 15 domains, Leitner boxes 0–5.
- **Grammar:** 28 lessons (`mcq | gap | tiles | listen | translate`). Integrity test claims ≥300 vocab items and ≥96 exam items.

### Prompts

Inline in API routes, not a prompt pack:

- `/api/sejour/talk` — per-role NPCs (Madame, Élodie, waiters, …) with `speak` + delivery tags on `audio`
- `/api/sejour/help` — rescue agent
- `/api/sejour/coach` — post-scene English coach
- `/api/sejour/review` — A1 DELF debrief
- `/api/sejour/translate` — `{fr,en}` for a highlight
- `epicerie/lib/gerard.ts` `persona()` — French-only grocer
- Teacher — hidden day planner / exam pick / writing grade

Models: `claude-sonnet-5` then `claude-haiku-4-5` (`lib/anthropic.ts`).

### Speech

- **In:** typing only.
- **Out:** `hear()` → `POST /api/sejour/voice` → ElevenLabs `eleven_v3` **streaming PCM 24 kHz**. No `language_code`. Hardcoded French library voice IDs. Fallbacks: Orpheus (`ORPHEUS_API_URL`), then OpenTTS / DeepInfra Kokoro.
- Standalone épicerie voice route is **non-streaming MPEG** plus `speechSynthesis` `fr-FR` — only reachable if `Epicerie.tsx` is mounted (it is not).

### UI

Photo header + paper sheet (`sejour.css` + `epicerie.css`), Fraunces/Lora/Caveat latin woff2s, coin purse, gesture pad, highlight-to-hear, Help 🆘, listening vs reading toggle. Chrome is English; NPC lines are French.

### Deployment extras

`RAILWAY.md` § “Le Séjour” lists `AUTH_SECRET`, `GOOGLE_*`, `ANTHROPIC_API_KEY`, `MISTRAL_API_KEY`, `ELEVENLABS_API_KEY`. `.env.example` documents `ORPHEUS_TTS_URL`; the voice route reads `ORPHEUS_API_URL` instead.

---

## 4. Georgian — Tourist Mode

**Product (as coded):** 18-day beginner ski-tourist course (Tbilisi airport → hotel/café → Gudauri). Short latin drills, then live AI scenes, plus mid-day **Mkhedruli sign recognition** (not an alphabet course).

Hub: `/georgia`. Tagline: “Beginner Georgian for a ski trip — short lessons, then real conversations.”

### Day loop (`Georgia.tsx`)

Tutorial (day 1) → open → lesson/vocab → roleplay A → review → script lesson (day 2+) → optional bridge → roleplay B → review → flashcards → reading (**day 1 only** in the live branch) → checkpoint (D3/D8/D13/D18) → close.

Modes T / C / R (teach / combined / reinforce) live in `content/plan.ts`.

**Stale 14-day leftovers** still in tutorial copy, `types.ts` (`currentDay // 1..14`), `db.ts` comment (“Parallel 14-day Georgia course”), checkpoint brand CP3/CP7/CP10/CP14, and `hideNpcText` clamping day to 14.

### Functions vs French

- **Latin production, Mkhedruli recognition.** Chat bubbles are tourist latin (`gamarjoba`). Mkhedruli is for signs, menus, readings, and TTS.
- No 28-day grammar course, no weekly exam, no coin wallet, no Madame host.
- Scene **goals** (`goal_done`) instead of a mystery.
- Phrasebook `{ ka, latin, en }`.
- Checkpoints are latin production probes.

### Data

- Save `georgia:v1`: day, phrases, mastered, gaps, lessons/scenarios/readings done, unlocked places, visits, drill, tutorial, listeningMode, checkpoints, `inProgress`.
- Vocab `{ ka, latin, en, day, domain, core, acceptLatin }`.
- Parallel `GeorgiaCourseState` / `georgiaVocab` exist on the user bundle; **the hub UI is driven by `GeorgiaSave`**, not that course bundle.

### Prompts

- `/api/georgia/talk` — NPCs; `speak.line` must be latin; `speak.audio` may be Mkhedruli for TTS; post-process `romanizeSpokenLine`
- `/api/georgia/help` — Soft Help #1 English-only
- `/api/georgia/coach`, `/review`, `/translate` (`{ka,latin,en}`)

### Speech

- **In:** typing latin (+ gestures/pointing). No Georgian IME, no on-screen Mkhedruli keyboard.
- **Out:** `hear()` → `/api/georgia/voice` → ElevenLabs `eleven_v3` + **`language_code: "ka"`**, PCM stream, **disjoint voice IDs** from French. Comment in `voices.ts`: `eleven_multilingual_v2` does **not** support Georgian. Browser `speechSynthesis` fallback looks for a `ka` / Georgian voice.
- Mute: `NEXT_PUBLIC_GEORGIA_VOICE_MUTE=1`.
- No Orpheus fallback (French-only).

### Non-Latin issues (see also the template)

- Fonts CSS names `"Noto Sans Georgian"` / `"Noto Serif Georgian"` but **no Georgian woff2 is in the repo**. Layout loads latin Fraunces/Lora only. Fallback includes `Georgia` — the English serif named Georgia.
- Unicode detect `/[\u10A0-\u10FF]/` (whole Georgian block, including Asomtavruli capitals).
- Tourist transliteration (not ISO 9984): ყ → `q`/`q/k`, ejective marks optional, apostrophes stripped.
- `review-canon` forces typeable latin; `answers.ts` will still accept pasted Mkhedruli if `expectKa` is set.

**Unverified:** Mkhedruli glyph rendering on a machine without Noto; ElevenLabs quality of latin vs Mkhedruli; browser Georgian TTS.

### Dead / unused in the live loop (from imports, not a playthrough)

- `ScenarioPlay.tsx` + `GEORGIA_SCENARIOS` — not imported by the day loop
- Most readings skipped after day 1 (`breakfast_board`, `village_flyer`, `postcard` never planned)
- `/georgia/script-smoke` — unlinked QA page

---

## 5. German — Die Querschrift

**Product (as coded):** 7-day **C2** newsroom mystery. Volunteer reporter at indie weekly *Die Querschrift*, Leipzig-Plagwitz. Fair-play investigation (who is buying the paper / Hafenhalle) plus daily *Textsorte* writing.

Hub: `/deutsch`. One visual-novel shell (`Deutsch.tsx` ~1700 lines), not a village of scene components.

### Functions

- Explore office rooms + city pins (map with EG/UG stairs to the archive)
- Talk and **SMS** in German
- Find / present evidence (deterministic flag engine in `lib/mystery.ts`)
- Leave-conversation C2 tutor
- Daily writing desk; day 7 publish judged by a hidden GM (`/api/deutsch/gm`)
- Kalle the office dog — typed German commands, no mystery spoilers

### Data

Save `deutsch:v1`: day, flags, unlocked places/rooms/people, notebooks, suspects, dogBond, smsThreads, writings, evidenceFailCounts, `inProgress`. `phrases[]` is parsed but **never written** by the hook — no phrasebook UI.

### Prompts

- Per-NPC `systemPrompt` in `content/people.ts` plus `DEUTSCH_SPEECH_RULE` (Standarddeutsch only, no dialect word-forms, no English in in-world lines)
- Hard mystery rules on `/api/deutsch/talk` and `/sms` (never dump the buyer; Leyla titled-ask gate; Anke Rheinaue scrub)
- Review / writing / GM are live LLM routes
- **`/api/deutsch/coach`, `/help`, `/translate`, `/voice` are stubs or unused by the UI**

### Speech

- **In:** typing. Placeholder “Deutsch tippen…”. **No `looksGerman` gate** (unlike French).
- **Out:** `/api/deutsch/voice` returns `{ ok: true, audio: null, note: "Voice stub for deutsch parity." }`. Talk `speak` has no `audio` field. **No TTS in this module.**

### UI

Tailwind newsprint palette (`#1a1612` / `#e8d5b0`). No `deutsch.css`, no extra fonts. HUD: Karte, Hilfe, Besucherbuch, Aufgaben, Verdacht, Belege, Phone FAB. Chrome mixes German (in-world) and some German UI (“Tag n/7”).

### Architecture vs the others

Closest to a **visual novel + flag machine**, not Séjour’s day-in-the-village or Georgia’s tourist syllabus. Unique: SMS, writing desk, GM publish, dog. Missing vs French/Georgia: TTS, live help/translate/coach, phrasebook, gestures, course SRS.

---

## 6. How the three modules differ (summary)

| | **French (Le Séjour)** | **Georgian** | **German** |
|---|---|---|---|
| **Level / length** | A1, 28 days + weekly exams | Beginner tourist, 18 days | C2, 7 days |
| **Fantasy** | Village homestay | Ski trip (airport → Gudauri) | Leipzig newsroom mystery |
| **Entry** | `/course` then `/sejour` | `/georgia` | `/deutsch` |
| **Content format** | `{ fr, en }` + grammar/exam banks | `{ ka, latin, en }` + script lessons | German catalogs (days, people, clues, suspects) |
| **Save** | `sejour:v2` + `CourseState` | `georgia:v1` | `deutsch:v1` |
| **Player input** | Typed French; `looksFrench` | Typed tourist latin; Mkhedruli optional in scoring | Typed German; not gated |
| **NPC language** | French (Madame bilingual) | Latin in bubble; Mkhedruli for TTS/signs | Standarddeutsch only |
| **TTS** | ElevenLabs v3 PCM stream, no `language_code`; Orpheus fallback | ElevenLabs v3 + `language_code: ka`; no Orpheus | Stub |
| **STT** | None | None | None |
| **Extra verbs** | Pay with coins, point, gestures, grammar/SRS/exams | Script tiles, checkpoints, hand_object | SMS, presents, writing, dog, GM |
| **Fonts** | Latin Fraunces/Lora/Caveat bundled | Latin bundled; Mkhedruli **not** bundled | System / Tailwind only |
| **CSS** | `sejour.css` + `epicerie.css` | `georgia.css` + `epicerie.css` | None |
| **Help / translate / coach** | Live | Live | Stub / unused |
| **Railway extras** | Google auth, ElevenLabs, Teacher in DB | Same web service + `NEXT_PUBLIC_GEORGIA_VOICE_MUTE` | Same web service; Anthropic only |

---

## 7. Routing map

```
/                     login (invite / Google / email)
/home                 pick a course
/course               French hub
/course/grammar
/course/vocab
/course/exam
/course/placement     implemented, unlinked
/sejour               French village
/epicerie             redirect → /home
/georgia              Georgian hub + game
/georgia/script-smoke unlinked QA
/deutsch              German hub + game
/admin                instructors
/api/sejour/*         talk, voice, help, coach, review, translate
/api/course/*         today, grammar, vocab, exam, placement, sejour/complete
/api/epicerie/*       shopkeeper, voice, debrief
/api/georgia/*        talk, voice, help, coach, review, translate
/api/deutsch/*        talk, sms, review, writing, gm, + stubs
/api/save             game = sejour | epicerie | georgia | deutsch
/api/track            sejour | georgia | deutsch
```

---

## 8. Configuration and deployment (language app)

**Railway (`railway.toml`):** one `web` service, Nixpacks, `pnpm --filter @wargame/web start`. `RAILWAY.md` still describes a four-service wargame (web + worker + Postgres + Redis). Language features run on **web + Postgres**. Redis/worker are not required by the language routes in this tree.

**Env the language code actually reads** (from `.env.example` + route files):

| Variable | Used for |
|---|---|
| `DATABASE_URL` | User bundle / saves |
| `AUTH_SECRET` | Session HMAC |
| `ADMIN_EMAILS`, `ADMIN_PASSWORD` | Admin |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | OAuth |
| `ANTHROPIC_API_KEY` | Primary LLM |
| `MISTRAL_API_KEY`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `OPEN_LLM_*`, `OLLAMA_MODEL`, `PREFER_OPEN_LLM` | LLM fallbacks |
| `ELEVENLABS_API_KEY` | French + Georgian TTS |
| `ELEVENLABS_VOICE_ID` | Standalone épicerie Gérard only |
| `ORPHEUS_API_URL` (not `ORPHEUS_TTS_URL`), `ORPHEUS_*`, `PREFER_ORPHEUS` | French TTS fallback |
| `OPEN_TTS_*`, `DEEPINFRA_API_KEY`, `HF_TOKEN`, `BASETEN_API_KEY`, `PREFER_OPEN_TTS` | Further French TTS fallbacks |
| `NEXT_PUBLIC_GEORGIA_VOICE_MUTE` | Skip Georgian TTS from the browser |

**Unverified:** which of these are set on the live Railway project, public URL, and whether auto-deploy on `main` is still enabled as `RAILWAY.md` claims.
