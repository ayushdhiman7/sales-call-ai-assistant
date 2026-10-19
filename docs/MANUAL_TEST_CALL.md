# How to use Summit Auto AI Call Assistant

Full walkthrough of the app — same path as the overview video (`npm run demo:video`).

**Start here:** [http://localhost:3000](http://localhost:3000) (opens the Calls page).

---

## 1. Calls — sales floor overview

1. Open **Calls** in the left sidebar (or go to `/calls`)
2. Look across the **full page**:
   - Top stats: calls today, hot leads, warm leads, average length  
   - Lead mix strip (Hot / Warm / Cold)  
   - Highlighted hot-lead card  
   - Full-width **call table** underneath  

This is the home screen for the sales floor.

---

## 2. Filter and search calls

Above the table:

1. Click **All calls** — every call  
2. Click **Hot** / **Warm** / **Cold** — filter by AI lead score  
3. Click **Test** — only Test call uploads / pastes (demo runs)  
4. Use the search box: type a **name**, **agent**, or **phone**  

Clear search and set filter back to **All calls** when you’re done.

---

## 3. Open a call detail

1. Click any caller name (or the chevron) in the table  
2. On the call detail page you’ll see the **full layout**:
   - Caller name, phone, time, duration, agent  
   - Badges: lead score (Hot/Warm/Cold), status, and **Test** if it was a demo run  
   - **AI summary** + why it scored that way + vehicle interest  
   - Full **transcript** (Agent vs Customer)  
   - **Recording** player  
   - **Next steps** for the sales team  
   - **SMS** composer with a suggested follow-up message  

3. Use **Previous** / **Next** to move between calls  
4. Click **All calls** to return to the list  

---

## 4. Leads board

1. Click **Leads** in the sidebar  
2. Switch tabs: **Hot** → **Warm** → **Cold**  
3. Each card shows the caller, score, short summary, and time  
4. Click a card to open that call’s detail (same screen as §3)  

Use Leads when you only care about “who do I call back first?”

---

## 5. Test call — paste text (no audio)

Use this when you want a fast demo without Deepgram.

1. Go to **Calls**  
2. Click the blue **Test call** button (top right)  
3. Open the **Paste text** tab  
4. Pick a sample chip (e.g. **Hot · SUV test drive**) — or paste your own `Agent:` / `Customer:` lines  
5. Click **Analyze transcript**  
6. Wait a few seconds → you land on a new call detail with a **Test** badge  
7. Review summary, score, transcript, next steps, and SMS draft  

Sample scripts also live in `demo-samples/*.txt`.

---

## 6. Test call — upload audio (full pipeline)

Use this for the real path: **recording → Deepgram → Gemini → dashboard**.

1. **Test call** → **Upload audio**  
2. Choose a file (demo: `demo-samples/fixtures/sample-call.mp3`)  
3. Click **Transcribe & analyze**  
4. Wait while it uploads and transcribes (often 15–60s)  
5. Review the call detail the same way as §3  

Needs `DEEPGRAM_API_KEY` and `GEMINI_API_KEY` in `.env`.

---

## 7. Find your test runs again

1. **Calls** → filter **Test** — every upload / paste shows here  
2. **Leads** — the new call also appears under Hot / Warm / Cold  

---

## What each area is for

| Area | Purpose |
| --- | --- |
| **Calls** | Full history of every sales call |
| **Filters / search** | Narrow by score, test runs, or name |
| **Call detail** | Transcript, AI summary, score, recording, SMS |
| **Leads** | Prioritize follow-ups by Hot / Warm / Cold |
| **Test call** | Demo the pipeline without a live phone line |

---

## Re-record / voice-over the demo video

App must be running on **http://localhost:3000**:

```bash
# silent UI walkthrough (Playwright)
npm run demo:video

# add Deepgram Aura voice-over that reads the captions
npm run demo:voiceover
```

- Caption script: `demo-videos/captions.srt`  
- Demo with Deepgram voice-over: `demo-videos/AI_Call_Assistant_Demo_with_voiceover.mp4`
