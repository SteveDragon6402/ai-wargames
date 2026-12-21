# Language template

What it takes to add a fourth language to this app **as the code is structured today** (copy a track, wire it into the shared registry). This is a checklist, not an implementation.

**Default pattern:** a Latin-script language should follow **French (Le Séjour)** for conversation + TTS, unless the product is a mystery/VN — then German is the closer shell. A **non-Latin** language should follow **Georgian**, not French, for script, fonts, input, transliteration, and TTS `language_code`.

German is **not** a good “easy Latin” clone: it has no TTS, no `looksX` gate, no help/translate, and a unique mystery/writing/SMS stack.

---

## 0. Decide the product shape first

Adding a language is not a locale file. Each existing track is a **bespoke game**. Before touching files, pick:

1. **Level and length** (A1 28-day stay vs beginner 18-day tourist vs C2 7-day mystery).
2. **Input script** — learner types native orthography, a romanization, or both.
3. **TTS script** — what string is sent to ElevenLabs (native script is usually better).
4. **Whether you need** a grammar course, SRS, exams, wallet/gestures, SMS, writing desk, or script-recognition lessons.

Until those are chosen, do not copy French wholesale into a non-Latin language (Georgia already paid that tax: latin bubbles + Mkhedruli TTS/signs).

Suggested ids (examples only): `italiano` / `it`, `espanol` / `es`, `hindi` / `hi`, `japanese` / `ja`. Use a short ASCII track id (`[a-z]+`) because it becomes a route, `GameId`, localStorage key, and `POST /api/track` value.

---

## 1. Shared registry (every new language)

These files are the **minimum wiring**. Missing any of them means the new game will not appear, will not save, or will 401.

### Must change

| File | What to add |
|---|---|
| `apps/web/lib/tracks.ts` | Track id, `label`, `language`, `tagline`, `href`, `days`. `TRACKS` array. |
| `apps/web/lib/game-menu.test.ts` | Assert href, days, uniqueness vs existing tracks. |
| `apps/web/app/home/page.tsx` | Menu card, status loader (`/api/save?game=…` or `/api/course/today`), accent colours, CTA copy. |
| `apps/web/lib/db.ts` | Extend `GameId`; `UserLearningBundle.saves.<id>`; `saveGameState` `activeTrack` branch; any parallel `*Course` / `*Vocab` maps. |
| `apps/web/lib/db.test.ts` | Isolation: new save must not clobber sejour/georgia/deutsch. |
| `apps/web/app/api/save/route.ts` | `GAMES` list, `isGameId`, `parseXSave` branch, error string. |
| `apps/web/app/api/track/route.ts` | Error string currently hardcodes `'sejour', 'georgia', or 'deutsch'`. |
| `apps/web/middleware.ts` | Allow static prefix `/<track>/` without session; in development, allow `/<track>` and `/api/<track>`. |
| `apps/web/app/page.tsx` | Only if login chrome should stop saying “Le Séjour” / Saint-Aubin for every language. Optional but the current `/` is French-branded. |
| `.env.example` | Any new voice mute flags, language codes, voice ids. |
| `RAILWAY.md` | New env vars / OAuth redirect notes if any. |
| `apps/web/package.json` `test` script | Glob for `app/<track>/lib/*.test.ts` (and content tests). |

### Must add (new tree)

```
apps/web/app/<track>/
  page.tsx              # auth gate, POST /api/track, render shell
  layout.tsx            # metadata, fonts, CSS
  types.ts              # if the track has a course bundle
  <track>.css           # skip only if you truly want Tailwind-only like deutsch
  hooks/useX.ts
  lib/save.ts           # parse / empty / prefer
  lib/voice.ts          # hear() client — omit only if TTS stays stubbed
  components/…          # at least a shell
  content/…             # lessons, people, places, plan
apps/web/app/api/<track>/
  talk/route.ts
  voice/route.ts        # even a stub, for parity
  help/route.ts
  coach/route.ts
  review/route.ts
  translate/route.ts
apps/web/public/<track>/
  people/ scenes/ objects/ ui/ …
```

`layout.tsx` `metadata.title` / `description` are user-visible UI strings.

---

## 2. Latin-script language (easier — follow French)

Use this when the writing system is Latin (French, German, Spanish, Italian, Polish, …) **and** the learner is expected to type the language itself, not a transcription.

German already exists as a Latin-script track but is a different *genre*. For a **conversational immersion** language, copy Séjour + course, not Deutsch.

### 2.1 Content and data format

Copy the French shapes, rename the target-language field (`fr` → `it`, `es`, …). Do not invent a `ka`/`latin` pair unless you also want a romanization.

| Artifact | French source | What to author |
|---|---|---|
| Track metadata | `lib/tracks.ts` | Label, tagline, day count |
| Day plan / calendar | `course/content/plan.ts` | Unlock schedule |
| Grammar lessons | `course/content/grammar.ts` | 1 per day if you keep the course |
| Vocab bank | `course/content/vocab.ts` | `{ xx, en, article?, domain, week, core }` |
| Spoken push | `course/content/spoken.ts` | Phrases the NPC may use |
| Exam bank | `course/content/exam-bank.ts` | Weekly papers |
| Probes | `course/content/probes.ts` | Hidden Teacher notes |
| Placement | `course/content/placement.ts` | Optional; currently unlinked + always “passed” |
| Village people | `sejour/data/people.ts` | Names, portraits, roles |
| Places / gates | `sejour/world/places.ts`, `gates.ts`, `tuning.ts` | Map of the world |
| Shop items | `epicerie/data/items.ts` | Only if you keep a grocer |
| Phrase type | `sejour/lib/save.ts` `Phrase` | `{ xx, en }` |
| Save version key | `sejour:v2` | New key, e.g. `italiano:v1` — never reuse `sejour:v2` |

**Do not** share French vocab ids or grammar lesson ids. Review/coach prompts cite those ids.

### 2.2 Language detector (player input)

French: `apps/web/app/epicerie/lib/french.ts` — stem list + `looksFrench` / `isFrenchUtterance` / `labelForLine`. Wired into composers, hear-selection, and village-complete.

For a new Latin language:

- [ ] New `lib/<lang>.ts` with a word-list or script heuristic
- [ ] Tests (see `french.test.ts`)
- [ ] Wire into the composer, TTS guard (`hear(..., language)`), and “day complete” API
- [ ] Refusal copy (“That's not French.”) translated to the new pair

German skipped this. If you skip it, learners can submit English and the NPC prompt is the only defence (**unverified** how well the model holds).

### 2.3 Prompts

Every NPC system prompt is **inline** in `api/sejour/talk/route.ts` (and `gerard.ts`). There is no i18n catalog.

Checklist:

- [ ] Talk route: one system prompt per role; “speak only \<language\>"; delivery-tag contract for `audio`
- [ ] Help / coach / review / translate JSON shape (`{xx,en}`)
- [ ] Teacher (`lib/teacher`) if you keep a syllabus — today it is hard-coded as A1 French Saint-Aubin
- [ ] `looksX` examples in the prompt so the model knows messy learner spelling is OK
- [ ] Register (vous/tu, Sie/du, …)

### 2.4 Voice / TTS / STT

| Setting | French today | New Latin language |
|---|---|---|
| STT | **None** | Still none unless you implement [04](./04-voice-recognition.md) |
| TTS route | `/api/sejour/voice` | New `/api/<track>/voice` (do not dump new voices into the French `VOICES` map) |
| Model | `eleven_v3` | Same unless a language needs a different ElevenLabs model |
| `language_code` | **Omitted** | Add a BCP-47/ISO code if the vendor needs it (Georgian required `ka`; French omitted it) |
| Voice IDs | Hardcoded in the route | Pick **new** library voices; Georgia tests **forbid** reuse of French IDs |
| Streaming | PCM 24 kHz | Copy sejour client `lib/voice.ts` (`AudioContext`, `x-sample-rate`) |
| Fallback | Orpheus French voices; Kokoro `ff_siwis` | Orpheus is French-specific — **do not** reuse `pierre`/`amelie`/`marie` for Italian/Spanish. Browser `speechSynthesis` with `lang: "it-IT"` etc. is the cheap fallback |
| Delivery tags | `[warm] [short pause] …` | Keep if using `eleven_v3`; strip before OpenTTS |
| Env | `ELEVENLABS_API_KEY` | Same key; optional per-track mute `NEXT_PUBLIC_<TRACK>_VOICE_MUTE` |

Client `hear(character, text)` must POST to the **new** voice route.

### 2.5 UI strings (English chrome vs target language)

French pattern: **English chrome**, target language in NPC bubbles and drills.

Strings to hunt (not exhaustive — grep the new tree for `"Start"`, `"Continue"`, placeholders):

- [ ] `layout.tsx` title/description
- [ ] Hub / grammar / vocab / exam page copy
- [ ] Composer placeholder (“Say something… in French if you can”)
- [ ] Help, coach, review headings
- [ ] “That's not French.”
- [ ] `/home` card `language` + `tagline` + CTA
- [ ] Login page if you un-brand it from Le Séjour
- [ ] `aria-label`s on Hear buttons

Keep chrome in one metalanguage (English today) unless you are localizing the whole app — that is a separate i18n project.

### 2.6 UI / CSS / fonts

- [ ] Reuse `epicerie.css` + a new `*.css` **or** Tailwind-only (Deutsch)
- [ ] Latin Fraunces/Lora/Caveat already cover Western European languages. **Polish/Turkish/Vietnamese** need extra glyphs — the bundled files are `*-latin.woff2`. Check whether your orthography fits; if not, add a latin-ext subset under `apps/web/app/fonts/` and register it in `fonts.ts` (do not use Google CSS URLs — comment in `fonts.ts` says `next/font` 15.1 crashes on extensionless subset URLs).
- [ ] Public art: people, scenes, items. French has a large `public/sejour/` and `public/epicerie/` set.

### 2.7 Routing and auth

- [ ] `page.tsx` 401 → `/`, `POST /api/track { track }`
- [ ] Middleware static prefix so portraits load logged-out (login page may prefetch)
- [ ] If you add `/course-<lang>` vs a single `/course`: French course APIs are **not** parameterized by track. A second 28-day syllabus needs either a generalized course engine or a fork (`app/<track>/course/…` + `api/<track>/course/…`). **Do not** write Italian progress into `CourseState` / `sejour` vocab — that bundle is French.

### 2.8 Deployment

- [ ] No new Railway service for a language
- [ ] ElevenLabs voices must exist on the **same** account as `ELEVENLABS_API_KEY`
- [ ] Google OAuth redirects unchanged unless you add a new domain
- [ ] Postgres: additive JSON fields; no migration if you only add `saves.<id>` (file/Postgres blob). Confirm `db.ts` default empty bundle includes the new key so old rows still parse.

### Latin-script checklist (copy/paste)

```
[ ] Product shape chosen (immersion vs VN vs tourist)
[ ] Track id in tracks.ts + tests + home menu
[ ] GameId + save parser + /api/save + /api/track
[ ] middleware prefix
[ ] App tree: page, layout, hook, save, components, content
[ ] API tree: talk, voice, help, coach, review, translate
[ ] Public assets
[ ] looksX detector + tests (recommended)
[ ] Prompts: NPC language-only, audio tags
[ ] ElevenLabs voices (new IDs), PCM client, lang code if needed
[ ] TTS fallback that is not Orpheus-French
[ ] UI chrome strings
[ ] latin or latin-ext fonts
[ ] package.json test glob
[ ] .env.example notes
[ ] Isolation test vs existing saves
```

---

## 3. Non-Latin-script language (harder — follow Georgian)

Use this when the learner must **see** a non-Latin script (Mkhedruli, Cyrillic, Arabic, Devanagari, Hangul, Japanese, Greek, …) even if they **type** a transcription.

Georgia’s bet: **hear and read Mkhedruli, type tourist latin.** Copy that split unless you are ready for a native IME.

### 3.1 Extra product decisions (do this before files)

| Decision | Georgia’s choice | Alternatives |
|---|---|---|
| What appears in the chat bubble | Tourist latin | Native script, or both |
| What the learner types | Latin (`gamarjoba`) | Native IME, or dual |
| What TTS speaks | Prefer Mkhedruli; latin allowed with `language_code: ka` | Native only |
| How script is taught | Mid-day **sign recognition**, not alphabet | Full abjad/abugida/kana course |
| Transliteration standard | Ad-hoc tourist (ყ = `q`/`q/k`) | ISO / BGN / Hepburn / … |
| Fonts | CSS names Noto, **files not in repo** | **Bundle the woff2** (recommended) |

### 3.2 Content and data format

Every learner-facing phrase needs **three fields** (Georgia) or two if you drop romanization:

```ts
{ ka: string; latin: string; en: string }
```

Rename `ka` to your ISO code (`hi`, `ja`, `ru`, `ar`, …).

Must author (Georgia sources in `apps/web/app/georgia/`):

| Piece | File | Notes |
|---|---|---|
| Day spine | `content/plan.ts` | Teach / combined / reinforce |
| Lessons + drills | `content/lessons.ts` | Examples in native + latin + en |
| Vocab | `content/vocab.ts` | `acceptLatin` aliases (`kava` for `qava`) |
| Scenes | `content/scenes.ts` | Live talk, not `scenarios.ts` (unused) |
| Script lessons | `content/script-lessons.ts` | Sign targets `{ ka, latin, en }` |
| Readings | `content/readings.ts` | `bodyKa` / `bodyLatin` / `glossEn` — wire them or they will rot like Georgia’s unused readings |
| Menus / objects | `content/menus.ts`, `objects.ts` | Native script on the chalkboard |
| Phonetics table | `lib/mkhedruli-phonetics.ts` | One row per letter; `tts` payload |
| Review canon | `lib/review-canon.ts` | Native → typeable latin; collapse digraph seams |
| NPC line filters | `lib/npc-line.ts` | Strip native script from bubbles; keep it on audio |
| Answer matching | `lib/answers.ts` | `normalizeLatin` (NFKD) + `normalizeKa` (keep letters, strip punct) |
| Voice registry | `lib/voices.ts` | Model, `language_code`, per-character IDs, tests that IDs ≠ French |
| Save | `lib/save.ts` | New localStorage key |

### 3.3 Script, fonts, input

**Fonts (Georgia gap — do not copy blindly):**

- [ ] Subset and **self-host** the script (Noto Sans \<Script\>, or a licensed family) next to `apps/web/app/fonts/*.woff2`
- [ ] Register in `fonts.ts` with `next/font/local`
- [ ] Apply `lang="<bcp47>"` on native-script nodes
- [ ] Do **not** fall back to a Latin family whose *name* collides (Georgia CSS falls back to `Georgia` the English serif)

**Input:**

- [ ] Decide IME vs latin-only. Georgia has **no** `lang`, **no** `inputMode`, **no** virtual keyboard
- [ ] If native input: `lang`, `dir="rtl"` for Arabic/Hebrew, IME hint, paste handling, normalization (NFC)
- [ ] If latin input: composer placeholder (“Speak in latin Georgian…”), and a filter that strips leaked native letters from the bubble (`romanizeSpokenLine`)

**Text processing:**

- [ ] Unicode range detector (Georgia: `\u10A0-\u10FF` — too wide if you only want Mkhedruli `\u10D0-\u10FF`)
- [ ] Bidirectional text if RTL
- [ ] Combining marks / virama / nigori: NFKD in `normalizeLatin` already strips combining marks — **bad** for languages where the mark is the letter. Write a dedicated normalizer
- [ ] Word boundaries for scoring (no spaces in Japanese/Chinese)

### 3.4 Prompts (non-Latin extras)

Georgia talk tool:

- `line`: “LATIN/roman only. Never Mkhedruli. Never English.”
- `audio`: “May use Mkhedruli for clearer TTS.”
- `latinHint`: recovery if `line` is empty after stripping

Also:

- [ ] Post-process every model `line` through your romanizer (models leak script)
- [ ] Day-gated English (Georgia: latin+no gloss D1–3; zero English D5+)
- [ ] Review output forced to typeable latin (`forcePureTouristLatin`) so drills match the composer
- [ ] Translate JSON `{ native, latin, en }`

### 3.5 Voice / TTS / STT (non-Latin extras)

| Issue | Georgia’s handling | What to do for a new script |
|---|---|---|
| Model support | Comment: `eleven_multilingual_v2` **does not** support Georgian; must `eleven_v3` + `language_code: "ka"` | **Check ElevenLabs language list before picking voices.** Do not assume v2 multilingual covers the script |
| Voice library | Five Georgian-tagged professional voices, all male; disjoint from French IDs | Filter Voice Library by language tag; do not reuse Séjour IDs (enforced in `voices.test.ts`) |
| Payload script | Prefer native for pronunciation; bump `style` if Mkhedruli detected | Send native script; keep latin as fallback |
| Cache key | Includes model + language_code + voice + text | Copy that; native vs latin are different audio |
| Browser fallback | Search voices for `/ka(-|_|$)\|georgian/i`; else `ka-GE` vs `en-US` | Same pattern with your BCP-47; **unverified** that Safari/Chrome ship that voice |
| STT | None | Native-script STT will return native letters — you must **transliterate before the latin composer**, or switch the composer to native (see [04](./04-voice-recognition.md)) |
| Mute | `NEXT_PUBLIC_GEORGIA_VOICE_MUTE` | Add a sibling flag for overnight agents |

Orpheus / Kokoro French fallbacks **will mispronounce** a non-Latin language. Do not chain them.

### 3.6 UI strings and chrome

Same English-chrome rule as French, plus:

- [ ] Tutorial that explains “type latin / read signs”
- [ ] Script-lesson why-screens
- [ ] `lang` on tiles/buttons
- [ ] Flashcard recycle: native prompt → latin answer (Georgia)

### 3.7 Routing / config / deploy

Same shared registry as §1, plus:

- [ ] Unlinked QA page like `/georgia/script-smoke` is useful; do not ship it in the menu
- [ ] Confirm Railway Linux images have **your** font if you skip bundling (Georgia currently relies on the OS — **unverified**, likely tofu in CI)

### Non-Latin checklist (copy/paste)

```
[ ] All of the Latin shared-registry items in §1
[ ] Three-field content: native + latin + en (or a documented reason to drop one)
[ ] Unicode detector with the correct block (not a copied Mkhedruli range)
[ ] Bundled script font + lang= on native nodes
[ ] Bubble vs audio script policy + romanizeSpokenLine equivalent
[ ] Composer input policy (latin vs IME vs dual)
[ ] Phonetics / script-lesson tiles
[ ] Review-canon transliteration + answer normalizer that does not destroy the script
[ ] NPC prompts: line vs audio vs latinHint
[ ] ElevenLabs: model that actually supports the language + language_code + new voice IDs
[ ] No French Orpheus fallback
[ ] STT plan: native transcript → composer encoding
[ ] RTL / combining-mark / no-space scoring if applicable
[ ] Isolation tests; voices.test.ts disjoint IDs
[ ] Decide what happens to unused Georgia leftovers (scenarios, extra readings) so you do not clone dead files
```

### Issues discovered in the Georgian module (do not repeat)

1. **Fonts not bundled** — Noto named in CSS, latin-only woff2s loaded, `Georgia` as fallback.
2. **14-day copy vs 18-day spine** — tutorial, types, db comment, checkpoint labels, `hideNpcText`.
3. **Readings and scenarios authored but not in the live loop.**
4. **`GeorgiaCourseState` vs `GeorgiaSave`** — two progress models; hub uses save only.
5. **Transliteration is tourist, not standard** — aliases must be listed (`kava`/`qava`) or scoring fights the learner.
6. **Unicode range includes Asomtavruli** — fine for detect-and-strip, wrong if you assume every hit is Mkhedruli.
7. **TTS mute is a NEXT_PUBLIC flag** — easy to leave on in a deploy.
8. **All library voices male** (as of the 2026-12-07 comment in `voices.ts`) — gender/age casting is constrained.

---

## 4. Optional systems (only if the new language needs them)

Do not copy these by default.

| System | Lives in | Copy if… |
|---|---|---|
| 28-day grammar + SRS + exams | `app/course/*`, `api/course/*`, Teacher | You want a syllabus, not just scenes |
| Grocer / money / gestures | `app/epicerie/*` (engine still used by Séjour) | Pointing + till play |
| SMS + writing + GM + dog | `app/deutsch/*` | Mystery / desk German-style game |
| Placement quiz | `course/placement` | You actually link it and stop hard-coding `passed` |

---

## 5. Files you should **not** reuse as-is

- Root `README.md` / `DESIGN.md` / `docs/GAME_DESIGN.md` — wargame, not languages
- `apps/web/app/api/sejour/voice.ts` `VOICES` map — French-specific IDs
- Orpheus voice table — French names only
- `looksFrench` — French stem list
- `DEUTSCH_SPEECH_RULE` — Standarddeutsch / no-dialect (wrong for other languages)
- Georgia `GEORGIA_LANGUAGE_CODE = "ka"`
- `/epicerie` page — redirects; shopkeeper API is the reusable part
- `scripts/epicerie-live.mjs` — posts to missing `/api/gate`

---

## 6. Smoke checks after a language is wired (when someone implements this)

Not run for this investigation. When implementing:

1. Unit tests: save parse, answer matching, voice ID disjointness, menu metadata.
2. Logged-out: static `/<track>/people/*.jpg` 200; `/<track>` redirects to `/`.
3. Logged-in: menu card, start, one talk turn, one review, save round-trip, second browser sees cloud save.
4. TTS: one native-script line and one latin line (if both exist); confirm audio, not 502.
5. For non-Latin: screenshot Mkhedruli/native text — if tofu, fonts are wrong.
6. Confirm existing French/Georgian/German saves still load (`db` isolation).
