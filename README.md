<div align="center">

# AI Call Assistant

**Turn every sales call into your next sale.**

A portfolio demo for dealerships: record → transcribe → score leads → follow up by SMS — all on one sales-floor dashboard.

<br />

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Deepgram](https://img.shields.io/badge/Deepgram-STT%20%2B%20TTS-13EF93?logoColor=black)](https://deepgram.com/)
[![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?logo=google&logoColor=white)](https://ai.google.dev/)
[![Twilio](https://img.shields.io/badge/Twilio-Voice%20%2B%20SMS-F22F46?logo=twilio&logoColor=white)](https://www.twilio.com/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![Demo](https://img.shields.io/badge/Portfolio-Demo-blueviolet)](#)

<br />

[Quick start](#-quick-start) ·
[How it works](#-how-it-works) ·
[Features](#-features) ·
[Tech stack](#-tech-stack) ·
[Demo video](#-demo-video) ·
[Docs](#-docs)

<br />

<img src="docs/assets/thumbnail.png" alt="Summit Auto Sales — Calls dashboard" width="920" />

<sub>Calls floor — stats, Hot / Warm / Cold filters, AI summaries</sub>

</div>

---

## What it does

Inbound (or test) sales calls are transcribed, labeled Agent vs Customer, scored as **Hot / Warm / Cold**, given next steps, and shown on a live dashboard. Managers can send a suggested follow-up **SMS** in one click.

> [!NOTE]
> **Demo only** — Summit Auto Sales branding, seed data, no auth / billing / multi-tenant logic.

---

## How it works

```text
Call / upload  →  Deepgram (transcript + speakers)
               →  Gemini (relabel, summary, lead score, next steps, SMS draft)
               →  Supabase (or in-memory)  →  Calls / Leads dashboard
```

| Step | What happens |
| --- | --- |
| 1 | Call ends (Twilio) **or** you use **Test call** (audio / paste text) |
| 2 | Deepgram transcribes with speaker labels |
| 3 | Gemini scores the lead and writes summary + next steps |
| 4 | Dashboard updates; optional SMS via Twilio |

---

## Features

- **Calls** — full history, filters (Hot / Warm / Cold / Test), search
- **Call detail** — recording, transcript, AI summary, score, next steps, SMS composer
- **Leads** — board grouped by AI lead score
- **Test call** — upload audio (Deepgram) or paste transcript (Gemini only) — no Twilio required
- **Seed data** — one command to populate demo calls

<div align="center">
<img src="docs/assets/call-detail.png" alt="Call detail with AI summary and transcript" width="920" />
<br />
<sub>Call detail — AI summary, transcript, next steps, SMS draft</sub>
</div>

---

## Tech stack

| Layer | Tools |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| Database | Supabase (Postgres) · in-memory fallback without keys |
| Speech | Deepgram (transcription + optional Aura voice-over) |
| LLM | Google Gemini Flash (primary) · OpenAI optional |
| Telephony | Twilio Voice + SMS |
| QA / demo | Playwright e2e + recorded walkthrough |

---

## Quick start

```bash
npm install
cp .env.example .env   # add your keys
npm run dev            # http://localhost:3000
```

Seed demo data (optional, needs Supabase service role key):

```bash
npm run seed:sql -- force
```

Without Supabase, the app still runs with **in-memory** seed data.

---

## Environment

See [`.env.example`](.env.example).

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Summaries & lead scoring |
| `DEEPGRAM_API_KEY` | Audio transcription (+ voice-over script) |
| `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` | Persist calls in Postgres |
| `TWILIO_*` + `PUBLIC_BASE_URL` | Live voice + SMS (optional) |

---

## Routes

| Path | Page |
| --- | --- |
| `/calls` | Sales floor overview + call table |
| `/calls/[id]` | Call detail |
| `/leads` | Hot / Warm / Cold board |

---

## Demo video

A full-app walkthrough with Deepgram Aura narration:

- Video: [`demo-videos/AI_Call_Assistant_Demo_with_voiceover.mp4`](demo-videos/AI_Call_Assistant_Demo_with_voiceover.mp4)
- Captions: [`demo-videos/captions.srt`](demo-videos/captions.srt)

```bash
npm run demo:video      # Playwright UI recording
npm run demo:voiceover  # Deepgram TTS over captions.srt
```

How-to guide: [`docs/MANUAL_TEST_CALL.md`](docs/MANUAL_TEST_CALL.md)

---

## Docs

- [How to use the app](docs/MANUAL_TEST_CALL.md) — Calls, Leads, Test call (matches the demo video)
- [Supabase schema](supabase/schema.sql)
- [Demo transcript samples](demo-samples/)

---

## Twilio (optional)

Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`, and `PUBLIC_BASE_URL` (tunnel or deploy).

TwiML should record with `dualChannel="true"` and POST to `/api/twilio/recording`.

```bash
npm run twilio:setup
```

---

<div align="center">

**AI Call Assistant** · Summit Auto Sales demo

Made for portfolio delivery — not a production multi-tenant product.

</div>
