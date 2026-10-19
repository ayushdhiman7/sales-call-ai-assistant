# Demo call transcripts (4 scenarios)

Use these with **Test call → Paste text** (no audio / Twilio needed).

| File | Expected lead | Story |
| --- | --- | --- |
| `01-hot-suv-testdrive.txt` | **Hot** | Mike wants used SUV under $25K + test drive Thursday |
| `02-warm-sedan-browsing.txt` | **Warm** | Sarah interested in sedan, flexible timing |
| `03-cold-just-looking.txt` | **Cold** | Browsing only, no budget / no test drive |
| `04-hot-tradein-financing.txt` | **Hot** | Emily trade-in + financing + visit tomorrow |

## How to use

1. Open the app → **Test call** → **Paste text**
2. Click a sample chip in the UI, **or** copy a `.txt` file into the box
3. Click **Analyze transcript**
4. Check **Calls** and **Leads** for Hot / Warm / Cold

## Audio uploads

Fixture for demos / Playwright: **`fixtures/sample-call.mp3`**

1. Open the app → **Test call** → **Upload audio**
2. Choose `demo-samples/fixtures/sample-call.mp3`
3. Click **Transcribe & analyze** (needs `DEEPGRAM_API_KEY`)

Or record yourself reading one of the scripts above and upload that file.

See **`docs/MANUAL_TEST_CALL.md`** for the full app how-to (Calls, Leads, Test call) and `npm run demo:video` for a 1920×1080 overview recording.
