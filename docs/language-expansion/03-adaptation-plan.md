# Adaptation plan

Ordered plan to add another language **later**. This document does not implement it.

Work in a feature branch. Do not merge to `main` or deploy from this investigation.

---

## Principles

1. **Do not fork French into a non-Latin language.** Georgia is the existence proof that bubbles, TTS, fonts, and scoring must be designed for the script.
2. **Do not dump a fourth tree that copies every Georgia leftover.** Skip unused `scenarios.ts` / extra readings unless you wire them.
3. **Prefer a thin shared kernel** before the fourth language, or the fifth will hurt more. The refactors below are optional but cheaper than a fourth parallel `GameId` snowflake.
4. **Keep French/Georgian/German behaviour unchanged** while extracting. Extraction PRs should be test-only + move files, no prompt rewrites.

---

## Phase 0 — Product (before code)

1. Name, ISO code, CEFR target, day count, setting.
2. Genre: immersion stay (French), tourist syllabus (Georgia), or VN mystery (German).
3. Script policy: bubble / type / TTS (see [template](./02-language-template.md) §3.1).
4. Must-have verbs: talk, review, help, TTS, grammar, SRS, wallet, SMS, writing, script tiles.
5. Voice: confirm ElevenLabs (or fallback) **actually lists the language** for `eleven_v3` and pick library voices. Georgia’s comment: `eleven_multilingual_v2` does not support Georgian.
6. STT: none (status quo) vs streaming (see [04](./04-voice-recognition.md)). Do not block the first playable on STT.

**Exit:** a one-page design in the PR, not a surprise mid-implementation.

---

## Phase 1 — Refactors that make adding languages easier

Do these on existing tracks with golden tests so the fourth language is not a fourth copy-paste.

### 1.1 Track registry as the single list

Today `TRACKS`, `GameId`, `GAMES` in `/api/save`, `/api/track` error strings, middleware prefixes, and `/home` cards are **four lists**.

- One `TRACK_DEFS` module: id, href, days, save parser, staticPrefix, accent.
- `/api/save` and `/api/track` iterate it.
- Middleware builds allowlists from it.

**Risk:** middleware matcher must stay explicit enough for Next.js.

### 1.2 Shared `hear()` PCM client

`sejour/lib/voice.ts` and `georgia/lib/voice.ts` both stream PCM 24 kHz into `AudioContext`. Deutsch has no client.

- Extract `lib/tts/pcm-player.ts` + `postVoice(route, { character, text })`.
- Keep per-track **route and voice registry** separate.

### 1.3 Shared talk post-processor interface

Each talk route: Anthropic tools → `speak` → strip tags → (Georgia) romanize.

- `lib/llm/talk.ts`: `createMessage`, forced `speak`, delivery-tag strip.
- Per-track: system prompt + `normalizeLine(line, audio)`.

### 1.4 Phrase / vocab generic

```ts
type L2Phrase = { native: string; latin?: string; en: string }
```

French: `native = fr`, no `latin`. Georgian: both. German: `native = de`, unused phrasebook today.

This unblocks translate/review JSON and flashcards.

### 1.5 Save merge helper

`preferGeorgiaSave` / `preferDeutschSave` / sejour merge are cousins. One `preferSave(a, b, score)` with track-specific `score`.

### 1.6 Course engine parameterization (only if the new language has a syllabus)

`CourseState` is French-shaped (28 days, Saint-Aubin places). Georgia’s unused `GeorgiaCourseState` shows a half-start.

Either:

- **A.** Keep course French-only; new tourist languages copy `georgia/` (no course), or
- **B.** `{ track, days, grammar[], vocab[] }` keyed in the user bundle.

Do not stuff Italian into `course: CourseState`.

### 1.7 Login chrome

`/` is hard-coded Le Séjour. A fourth language should not require a French village story to sign in. Move brand to “Language games” (already used on `/home`) or a neutral Saint-Aubin studio name.

**None of 1.1–1.7 are required** to ship one more language; they are the tax you pay otherwise.

---

## Phase 2 — Skeleton (empty track, all three existing still work)

Follow [template §1](./02-language-template.md).

1. Branch `cursor/<lang>-skeleton-…`.
2. Add track metadata + failing menu test, then implement.
3. Empty `page.tsx` (“Coming soon” is fine) + layout metadata.
4. `lib/save.ts` empty document + `/api/save` parser.
5. Middleware prefix + `POST /api/track`.
6. `/home` card with “Start”.
7. Isolation test in `db.test.ts`.

**Exit:** logged-in user (dev) can open the route and persist `{}`-shaped save without breaking other games. **Verify in browser** — this investigation did not.

---

## Phase 3 — Content spine (no LLM yet)

1. Day plan table (even if 7 days).
2. Phrase/vocab bank in the right record shape (2 fields Latin, 3 fields non-Latin).
3. One scene spec (location, NPC, goal, allowed words).
4. Non-Latin: 10 script-lesson targets + phonetics table + bundled font.
5. Portraits / one scene image so the shell is not a blank sheet.

**Exit:** flashcards or a script-smoke page work **offline** (Georgia `offline-help` pattern).

---

## Phase 4 — Talk / review / help

1. Copy the **closest** talk route (sejour or georgia), delete foreign names, write new prompts.
2. Wire composer → `/api/<track>/talk` → history on `inProgress`.
3. Review debrief + phrasebook write.
4. Help injections if the genre needs a 🆘.
5. Language gate (`looksX`) for Latin production; romanizer for non-Latin bubbles.

**Exit:** one scripted unit test with a mocked LLM **or** a recorded fixture. Live Anthropic is optional and costs money — keep usage modest.

---

## Phase 5 — Voice (TTS)

1. Registry like `georgia/lib/voices.ts` (model, language_code, IDs, disjointness test).
2. Streaming PCM route like sejour/georgia, not the épicerie MPEG route, not the deutsch stub.
3. Client `hear()`.
4. Non-Latin: send native script; confirm (manually) that latin fallback is intelligible.
5. Mute flag for agent runs.

**Exit:** one line of audio in a local browser with `ELEVENLABS_API_KEY`. **Not done here.**

Skip STT until the typed loop is fun. See Phase 7.

---

## Phase 6 — Polish to “menu ready”

1. Tutorial / first-day flow.
2. Checkpoints or exams if the pedagogy needs them.
3. Home-page continue/status like Georgia/Deutsch `inProgress`.
4. Admin: either show the new save day or document that `/admin` is still French-centric.
5. Grep stale copy (Georgia’s “Fourteen short days”).
6. Update `RAILWAY.md` / `.env.example`.

**Exit:** a playable day 1 on a preview deploy. Do not merge until French/Georgia/Deutsch smoke still pass.

---

## Phase 7 — Optional spoken input (after typed works)

See [04](./04-voice-recognition.md).

1. Mic permission UI on the composer (push-to-talk, not always-on).
2. Streaming STT with an explicit `language_code` (do not autodetect into English).
3. Non-Latin: map STT native text → composer encoding (transliterate if the UI is latin-only).
4. Keep typing as fallback (Firefox has no Web Speech API; school networks block mics).

---

## Suggested order of languages (if choosing)

Not a commitment — a cost ranking from this codebase:

| Next language | Why |
|---|---|
| Spanish / Italian | Latin, A1 stay, copy French; latin-ext fonts maybe |
| Another C2 European | Copy Deutsch; still no TTS until you wire voices |
| Ukrainian / Greek | Non-Latin but alphabetic; Georgia pattern + bundled font |
| Arabic / Hebrew | Georgia + RTL + shaping |
| Japanese | Kana/kanji teaching is a new product, not a font swap |
| Georgian-quality tourist for a language ElevenLabs barely covers | Highest TTS risk — validate voices on day 0 |

---

## Open questions

Resolve these before a large content push.

1. **Is the fourth language a fourth game, or a locale of Séjour?** The code has no locale layer. A “Le Séjour in Spain” is still a new track.
2. **Who owns `/` branding?** French village vs multilingual studio.
3. **Course engine:** fork or generalize? Georgia already sidestepped it.
4. **Typed latin vs native IME** for non-Latin? Georgia chose latin; STT will fight that unless you transliterate.
5. **ElevenLabs account:** can it clone / license a voice in the new language, or only library voices? Georgia was limited to five male Georgian tags (comment dated 2026-12-07, **library contents not re-fetched**).
6. **Teacher bot** is French A1. A new syllabus needs a new Teacher or none.
7. **Admin dossiers** are French-shaped (streak, grammar errors, 15 domains). Extend or leave instructors blind to the new track?
8. **Placement** is stubbed (`status: "passed"`). Copy that lie or actually gate?
9. **Deutsch TTS:** wire German voices before adding language four, so the PCM client exists on all tracks?
10. **Wargame leftovers:** `README.md`, worker env, Redis. Ignore for language work, or the repo story stays confusing for the next agent.
11. **Eval budget:** live NPC calls are the expensive part. Prefer fixtures; modest live checks on day 1 prompts only.
12. **Railway:** `RAILWAY.md` vs current `railway.toml` (web only). Confirm production topology before adding env vars.

---

## What this plan explicitly does not do

- Adapt the app to a new language now
- Change prompts, routes, or flags in `apps/web`
- Merge to `main` or deploy
- Claim a preview URL works (none was stood up)
