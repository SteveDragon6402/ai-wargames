# Voice recognition options

How speech works in the app today, and which STT services could make conversations more streaming and more spoken — especially for Georgian and other non-Latin scripts.

**Code claims** are from this repo (read 2026-12-21). **Vendor claims** are from the cited pages, fetched the same day. **No STT/TTS API was called** for this investigation. Latency numbers are vendor-published, not measured here.

---

## 1. What the app uses today

### Speech input (STT)

**None.** Learners type.

A search of `apps/web` for `SpeechRecognition`, `webkitSpeechRecognition`, `getUserMedia`, `MediaRecorder`, and `microphone` returns no matches. Composers are text fields (`placeholder="Speak in latin Georgian…"`, `"Deutsch tippen…"`, French “Say something…”).

There is no streaming recognition, no push-to-talk, no Whisper proxy.

### Speech output (TTS)

| Track | Implementation | Streaming? | Language tag | Notes |
|---|---|---|---|---|
| French village | `POST /api/sejour/voice` → ElevenLabs `eleven_v3` PCM 24 kHz | Yes (comment: first sound ~0.6s vs ~4.3s when buffered) | None | Hardcoded French library voice IDs; Orpheus / OpenTTS fallbacks |
| French épicerie route | `POST /api/epicerie/voice` MPEG | No | n/a | Unused page; `speechSynthesis` `fr-FR` fallback in `epicerie/lib/voice.ts` |
| Georgian | `POST /api/georgia/voice` → ElevenLabs `eleven_v3` + `language_code: "ka"` PCM 24 kHz | Yes | `ka` | Disjoint voice IDs; browser `speechSynthesis` fallback; mute via `NEXT_PUBLIC_GEORGIA_VOICE_MUTE` |
| German | `POST /api/deutsch/voice` | n/a | n/a | Returns `{ audio: null, note: "Voice stub for deutsch parity." }` |

NPC talk is **not** a realtime voice agent. Flow:

1. Learner submits a typed line.
2. Server waits for a full Anthropic `speak` tool call (no token streaming to the client).
3. Client may then `hear()` the `audio` string.

So even perfect STT would still sit in front of a **turn-based** LLM. “More streaming and more verbal” is two problems: (A) stream the learner’s speech into text while they talk; (B) optionally stream the NPC’s voice and/or LLM tokens. This doc is about (A). (B) already exists for French/Georgian NPC TTS; LLM token streaming does not.

### Stack fit

- Next.js App Router on Railway `web`
- Browser `AudioContext` already plays PCM 24 kHz from a fetch stream
- Secrets: `ELEVENLABS_API_KEY` already on web; Anthropic already on web
- No WebSocket server in the language app (`NEXT_PUBLIC_WS_URL` is leftover wargame)
- New STT that needs a **long-lived WebSocket from the browser** either (1) uses a client token so the browser talks to the vendor, or (2) needs a proxy (Railway web is request/response; streaming TTS already uses the HTTP response body)

---

## 2. What “more streaming / more verbal” would mean here

Minimum useful loop (typed fallback stays):

1. Hold-to-talk on the composer.
2. Stream audio to STT with an explicit language (`fr`, `ka`, `de`).
3. Show **interim** text in the composer.
4. On release / VAD end, put the **final** transcript in the same field `talk` already sends.
5. For Georgia: if STT returns Mkhedruli, **transliterate to tourist latin** before send (or switch the bubble policy — see open questions).

A bigger loop (true voice agent) would keep the mic open, barge-in, and stream NPC TTS over the learner. That fights the current “one `speak` tool call per turn” design and the listening-vs-reading pedagogy. Not recommended as the first step.

---

## 3. Options compared

Prices and language lists change. Recheck the cited pages before committing budget.

### 3.1 ElevenLabs Scribe (v3 Live / v2 Realtime)

**Fit:** Same vendor as current TTS. One `ELEVENLABS_API_KEY`. Client token flow is documented so the browser can stream without putting the key in JS.

| | |
|---|---|
| Streaming | WebSocket `wss://api.elevenlabs.io/v1/speech-to-text/realtime`; partial + committed transcripts; VAD or manual commit ([Realtime API](https://elevenlabs.io/docs/api-reference/speech-to-text/v-1-speech-to-text-realtime)) |
| Latency | Vendor: Scribe v2 Realtime median ~150 ms to committed transcript ([blog 2025-11-11](https://elevenlabs.io/blog/introducing-scribe-v2-realtime), [ASR models](https://elevenlabs.io/docs/eleven-agents/customization/asr-models)); Scribe v3 Live marketed as more accurate realtime ([STT overview](https://elevenlabs.io/docs/overview/capabilities/speech-to-text)) |
| Languages | 90+ including **French (`fra`)**, **German (`deu`)**, **Georgian (`kat`)** ([STT overview](https://elevenlabs.io/docs/overview/capabilities/speech-to-text)). Georgian WER band: **High Accuracy (>5% to ≤10%)**; French/German: **Excellent (≤5%)** (same page, Scribe v2 breakdown) |
| Non-Latin | Transcribes **in the spoken language’s script** (does not translate). Georgian → Mkhedruli, not tourist latin. Multilingual mode on v3 Live follows mid-sentence switches ([STT overview](https://elevenlabs.io/docs/overview/capabilities/speech-to-text)) |
| Cost | Batch Scribe v3/v2 **$0.20 / hour**; realtime Scribe v3 Live / v2 Realtime **$0.22 / hour**; billed per second; keyterm +$0.050/h, transcript editing +$0.066/h ([API pricing](https://elevenlabs.io/pricing/api), checked via that page 2026-12-21) |
| Stack | HTTP TTS already; add WS STT. Keyterm library can pin `madloba`, `tu sheidzleba`, village names |

**Caveats:** Georgian accuracy is a worse WER band than French/German — learner speech will be messy on purpose. Keyterms help. **Not measured here.**

### 3.2 Deepgram Nova-3 (and Flux)

| | |
|---|---|
| Streaming | `/v1/listen` streaming; Nova-3 general ASR; Flux STT adds model-native turn detection ([models overview](https://developers.deepgram.com/docs/models-languages-overview)) |
| Latency | Product page for Georgian claims “under 300 ms” ([Georgian STT](https://deepgram.com/product/speech-to-text/georgian)) — **vendor marketing, not a bench** |
| Languages | Nova-3 **monolingual includes Georgian `ka` / `ka-GE`** (added 2026-08-17, [changelog](https://developers.deepgram.com/changelog/2026/8/17.md)); streaming + batch. French `fr` / German `de` listed on the same overview. Flux is positioned for English / multilingual agents — confirm Flux language list before using Flux for `ka` |
| Non-Latin | Georgian models exist; Nov 2026 changelog improved **batch** Georgian, not streaming ([2026-11-24](https://developers.deepgram.com/changelog/2026/11/24)) |
| Cost | Promo pay-as-you-go: Nova-3 monolingual streaming **$0.0048 / min** (~$0.29/h); multilingual $0.0058/min; Flux English $0.0065/min; $200 free credit ([pricing](https://deepgram.com/pricing)) |
| Stack | New vendor + API key; WS from browser or proxy. Keyterm prompting is an add-on |

**Caveats:** Flux (best “agent” story) may not be the Georgian model — Nova-3 monolingual `language=ka` is the documented Georgian path.

### 3.3 OpenAI `gpt-live-transcribe` / `gpt-transcribe` / Whisper

| | |
|---|---|
| Streaming | `gpt-live-transcribe` via Realtime WebSocket/WebRTC, transcript deltas as audio arrives ([Realtime transcription](https://developers.openai.com/api/docs/guides/realtime-transcription)). `gpt-transcribe` is files / committed turns. `whisper-1` file-only, **no stream** ([transcriptions API](https://developers.openai.com/api/reference/resources/audio/subresources/transcriptions/methods/create)) |
| Latency | Live model is the low-latency one; no official median ms on the model card fetched here ([gpt-live-transcribe](https://developers.openai.com/api/docs/models/gpt-live-transcribe)) |
| Languages | Open-source Whisper tokenizer includes **`ka`: Georgian** among 98 languages ([whisper/tokenizer.py](https://github.com/openai/whisper/blob/main/whisper/tokenizer.py)). File `gpt-transcribe` accepts ISO 639-1 `languages` (e.g. `fr`) but the docs **do not publish a closed list that includes `ka`** — they say unsupported codes are rejected ([file transcription](https://developers.openai.com/api/docs/guides/speech-to-text)). A July 2026 OpenAI intro claims **57 languages** for both new models ([YouTube](https://www.youtube.com/watch?v=WeP9VUf1OoE)). **Whether `gpt-live-transcribe` includes Georgian is unverified** (do not assume Whisper’s 98 = live-transcribe’s 57). French and German are safely in ISO 639-1 examples |
| Cost | `gpt-transcribe` **$0.0045 / min** (~$0.27/h); `gpt-live-transcribe` **$0.017 / min** (~$1.02/h) ([model cards](https://developers.openai.com/api/docs/models/gpt-live-transcribe), [pricing](https://developers.openai.com/api/docs/pricing)). `whisper-1` still listed around $0.006/min in secondary roundups; **deprecated, shutdown 2027-02-26** ([file transcription](https://developers.openai.com/api/docs/guides/speech-to-text)) |
| Stack | New `OPENAI_API_KEY`. WebRTC path is browser-native. Keywords/prompt help village vocab |

**Caveats:** Do not build Georgian spoken mode on `gpt-live-transcribe` until a live `languages: ["ka"]` session is accepted. Whisper-1 is a batch backstop only.

### 3.4 Google Cloud Speech-to-Text (Chirp)

| | |
|---|---|
| Streaming | gRPC `streaming_recognize` with interim results ([streaming guide](https://docs.cloud.google.com/speech-to-text/docs/streaming-recognize)). **gRPC only** for streaming — awkward from a browser; needs a server proxy |
| Languages | **Georgian `ka-GE`** on chirp / chirp_2 / chirp_3 in several regions ([supported languages](https://docs.cloud.google.com/speech-to-text/docs/speech-to-text-supported-languages), updated 2026-12-11). French and German are on the same table (not copied here) |
| Cost | Not pulled in detail (keep usage modest). Typically billed per 15s; check current Google price list before choosing |
| Stack | Service account JSON on Railway; extra IAM. Heavier than ElevenLabs/Deepgram for this Next app |

### 3.5 Azure AI Speech

| | |
|---|---|
| Streaming | Real-time WebSocket; `ka-GE` **real-time ✅** ([language support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=stt)) |
| TTS bonus | Neural `ka-GE-EkaNeural` (F) / `ka-GE-GiorgiNeural` (M) on the same page — useful if ElevenLabs Georgian library stays male-only |
| Cost | Standard real-time STT **$1 / audio hour**; batch $0.18/h; F0 5 h/month free ([Azure pricing](https://azure.microsoft.com/en-us/pricing/details/speech/)) |
| Stack | New Azure resource; Speech SDK or REST. ~4–5× ElevenLabs Scribe realtime on list price |

### 3.6 AssemblyAI streaming

| | |
|---|---|
| Streaming | Yes, 32 languages, code-switch default ([streaming languages](https://www.assemblyai.com/docs/faq/language-support-for-real-time-transcription)) |
| Georgian | **Not in the 32.** Streaming list is Afrikaans…Zulu **without `ka`**. Georgian **`ka` is pre-recorded Universal-2 only** ([models](https://www.assemblyai.com/docs/getting-started/models.md)) |
| French / German | Yes (`fr`, `de`) |
| Verdict | Fine for a French/German typed→spoken experiment; **wrong for Georgian realtime** |

### 3.7 Browser Web Speech API (`SpeechRecognition`)

| | |
|---|---|
| Streaming | `interimResults` + `continuous` yield partials ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)) |
| Languages | No official list. Chrome demo includes **`ka-GE`** ([Stack Overflow dump of the demo](https://stackoverflow.com/questions/23733537/what-are-the-supported-languages-for-web-speech-api-in-html5)). Engine is typically a Google cloud service; audio leaves the device unless `processLocally` ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)) |
| Support | Chrome/Edge yes; **Firefox no**; Safari partial ([addpipe demo notes](https://addpipe.com/tech-demos/web-speech-api-demo/), [caniuse lang](https://caniuse.com/mdn-api_speechrecognition_lang)) |
| Cost | $0 to this app; quality, quota, and privacy are the browser vendor’s |
| Stack | Ten lines in the composer. No Railway change |

**Caveats:** Chrome ends sessions after silence even with `continuous` (restart loops). No keyterms. School laptops / iOS / Firefox make this a **progressive enhancement**, not the product.

### 3.8 Self-hosted Whisper (Groq / local)

Batch-style Whisper is fast on Groq but **not a low-latency streaming ASR**. Useful as a fallback “upload this clip” path, not for barge-in. Whisper’s language list includes Georgian (`ka`) ([tokenizer.py](https://github.com/openai/whisper/blob/main/whisper/tokenizer.py)). Accuracy on beginner Georgian **unverified**.

---

## 4. Comparison (realtime learner mic)

Approximate **list** prices for streaming STT, USD, 2026-12-21 sources above. Promo/commitment discounts exist.

| Option | Streaming mic | Published latency | FR | DE | **KA** | Other non-Latin (examples) | ~USD / audio hour | Fit with this Next.js app |
|---|---|---|---|---|---|---|---|---|
| **ElevenLabs Scribe Live** | WS + token | ~150 ms (v2 realtime, vendor) | Yes (≤5% WER band) | Yes (≤5%) | **Yes (`kat`, 5–10% WER band)** | 90+ (Arabic, Hindi, Japanese, Korean, Mandarin, …) | **$0.22** | Best vendor fit (already TTS) |
| **Deepgram Nova-3** | WS | &lt;300 ms claimed on KA page | Yes | Yes | **Yes (`ka`/`ka-GE`)** | Many Nova-3 monolingual + multilingual set | **~$0.29** promo | New key; strong KA changelog |
| **OpenAI gpt-live-transcribe** | WS / WebRTC | “low-latency” (no ms) | Yes (ISO codes) | Yes | **Unverified** on live-transcribe | 57 langs claimed; list not fully published | **~$1.02** | Easy WebRTC; KA not confirmed |
| **OpenAI whisper-1** | No (file) | n/a | Yes | Yes | Yes (tokenizer) | 98 langs | ~$0.36 | Deprecated 2027-02-26 |
| **Google Chirp** | gRPC stream | not pulled | Yes | Yes | **Yes `ka-GE`** | Broad Chirp table | (check GCP) | Needs proxy; heavy IAM |
| **Azure Speech** | WS | not pulled | Yes | Yes | **Yes `ka-GE`** | 80+ realtime locales | **$1.00** | Also has Georgian **neural TTS** |
| **AssemblyAI realtime** | WS | vendor agent-oriented | Yes | Yes | **No** | 32 langs, not KA | (not pulled) | Skip for Georgia |
| **Web Speech API** | Browser | varies | Often | Often | **Chrome demo `ka-GE`** | Depends on browser | $0 | Fragile; good prototype |

---

## 5. Non-Latin / Georgian specifics

1. **STT will emit Mkhedruli** (or Arabic, Devanagari, …). Georgia’s composer expects **latin**. You must either:
   - transliterate with `review-canon` / an extended `KA_TO_LATIN` before filling the input, or
   - accept native script in talk (today `answers.ts` can match `ka`, but NPC prompts say latin-only).
2. **Beginner pronunciation** will be worse than vendor WER tables (those are native/read speech). Bias with keyterms: taught vocab for the day (`spoken.ts` already builds that list).
3. **Latin speech of Georgian** (“gamarjoba” said with English vowels) may be transcribed as English or as Mkhedruli. Pin `language_code` / `language=ka`. Autodetect is dangerous.
4. **Fonts:** if you show STT Mkhedruli in the UI, bundle Noto — Georgia currently does not.
5. **TTS remains ElevenLabs v3 + `ka`.** STT choice does not replace that. Azure is the only option above that also offers **female** Georgian neural TTS on the public language table.

---

## 6. Recommendation

**Do not add STT in the same PR as a new language.** Typed + NPC TTS is the working loop.

When adding spoken input:

1. **Prototype with Web Speech API** (`lang = 'fr-FR' | 'ka-GE' | 'de-DE'`, push-to-talk, interim in the composer). Zero cost, proves UX. Treat as enhancement.
2. **Product STT: ElevenLabs Scribe v3 Live** (or v2 Realtime if you already tuned it).
   - Same key as TTS
   - Georgian is documented (`kat`)
   - Cheapest realtime among options that include KA
   - Keyterms = day’s latin/native vocab
   - Client tokens avoid a custom WS server
3. **Deepgram Nova-3 `language=ka`** as the A/B if Scribe’s 5–10% WER band is too rough on learner Georgian. Slightly more $/h, extra vendor.
4. **Avoid** AssemblyAI realtime for Georgian; **avoid** assuming OpenAI live-transcribe speaks Georgian until a `ka` session is accepted; **avoid** Azure/Google as the first integration (cost / gRPC) unless you also want Azure Georgian TTS for Deutsch-style female NPCs.

German should get **TTS before STT** (voice is still a stub). French/Georgian already speak; they should get STT first if the goal is “more verbal.”

### Modest rollout

- Push-to-talk only (not always-on) — cost tracks talking seconds at $0.22/h (~$0.00006 per second).
- Reuse `NEXT_PUBLIC_GEORGIA_VOICE_MUTE` pattern: `NEXT_PUBLIC_<TRACK>_STT=0` default off in agent/CI.
- Keep the text field; STT only fills it.

---

## 7. Sources

Fetched 2026-12-21 unless the page itself is older.

- ElevenLabs STT overview (languages, WER bands, v3 vs v3 Live): https://elevenlabs.io/docs/overview/capabilities/speech-to-text
- ElevenLabs realtime STT API: https://elevenlabs.io/docs/api-reference/speech-to-text/v-1-speech-to-text-realtime
- ElevenLabs ASR models (150 ms v2 realtime): https://elevenlabs.io/docs/eleven-agents/customization/asr-models
- Scribe v2 Realtime launch: https://elevenlabs.io/blog/introducing-scribe-v2-realtime
- ElevenLabs API pricing: https://elevenlabs.io/pricing/api
- Deepgram models/languages: https://developers.deepgram.com/docs/models-languages-overview
- Deepgram Nova-3 Georgian added: https://developers.deepgram.com/changelog/2026/8/17.md
- Deepgram Georgian product: https://deepgram.com/product/speech-to-text/georgian
- Deepgram pricing: https://deepgram.com/pricing
- OpenAI realtime transcription: https://developers.openai.com/api/docs/guides/realtime-transcription
- OpenAI file transcription / Whisper deprecation: https://developers.openai.com/api/docs/guides/speech-to-text
- OpenAI gpt-live-transcribe model card: https://developers.openai.com/api/docs/models/gpt-live-transcribe
- OpenAI pricing: https://developers.openai.com/api/docs/pricing
- OpenAI Whisper language list: https://github.com/openai/whisper/blob/main/whisper/tokenizer.py
- Google STT languages: https://docs.cloud.google.com/speech-to-text/docs/speech-to-text-supported-languages
- Google streaming: https://docs.cloud.google.com/speech-to-text/docs/streaming-recognize
- Azure Speech languages: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=stt
- Azure Speech pricing: https://azure.microsoft.com/en-us/pricing/details/speech/
- AssemblyAI streaming languages: https://www.assemblyai.com/docs/faq/language-support-for-real-time-transcription
- AssemblyAI models (KA on Universal-2 only): https://www.assemblyai.com/docs/getting-started/models.md
- MDN SpeechRecognition: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition

---

## 8. Unverified

- Any WER on *this* app’s learners
- Whether production Railway has `ELEVENLABS_API_KEY`
- Scribe Georgian on tourist-latin *speech* (saying “gamarjoba” vs speaking Georgian)
- `gpt-live-transcribe` accepting `languages: ["ka"]`
- Chrome `ka-GE` quality vs Scribe
- Actual 0.6s French TTS first-byte (comment in `sejour` voice route only)
