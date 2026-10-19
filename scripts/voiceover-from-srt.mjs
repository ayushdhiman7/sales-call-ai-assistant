/**
 * Speak an SRT with Deepgram Aura and mux onto a video (ducks original audio).
 *
 *   node scripts/voiceover-from-srt.mjs [video.mp4] [captions.srt] [out.mp4]
 */
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
} from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const INPUT = process.argv[2] ?? "/home/ubuntu/Downloads/AI_Call_Assistant_Demo.mp4";
const SRT = process.argv[3] ?? join(root, "demo-videos/captions.srt");
const OUTPUT =
  process.argv[4] ??
  join(root, "demo-videos/AI_Call_Assistant_Demo_with_voiceover.mp4");
const WORK = join(root, "demo-videos/work-vo");

function loadEnv() {
  const env = {};
  for (const file of [".env.local", ".env"]) {
    const p = join(root, file);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, "utf8").split("\n")) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m && !(m[1] in env)) env[m[1]] = m[2].trim();
    }
  }
  return env;
}

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.status !== 0) {
    throw new Error(`${cmd} failed:\n${r.stderr || r.stdout}`);
  }
  return r;
}

function parseSrt(text) {
  const blocks = text.trim().split(/\n\s*\n/);
  const segs = [];
  for (const b of blocks) {
    const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) continue;
    const timeLine = lines.find((l) => l.includes("-->"));
    if (!timeLine) continue;
    const [a, b2] = timeLine.split("-->").map((s) => s.trim());
    const toSec = (t) => {
      const [hms, ms] = t.replace(",", ".").split(".");
      const [h, m, s] = hms.split(":").map(Number);
      return h * 3600 + m * 60 + s + Number(`0.${ms || "0"}`);
    };
    const textLines = lines.slice(lines.indexOf(timeLine) + 1);
    segs.push({ start: toSec(a), end: toSec(b2), text: textLines.join(" ") });
  }
  return segs;
}

async function deepgramSpeak(apiKey, text, outPath) {
  const url =
    "https://api.deepgram.com/v1/speak?model=aura-2-thalia-en&encoding=linear16&container=wav&sample_rate=24000";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Token ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) {
    throw new Error(`Deepgram TTS ${res.status}: ${(await res.text()).slice(0, 400)}`);
  }
  writeFileSync(outPath, Buffer.from(await res.arrayBuffer()));
}

function wavDurationSec(path) {
  // rough from filesize for PCM 24k mono 16-bit: (size-44)/48000
  const buf = readFileSync(path);
  return Math.max(0.1, (buf.length - 44) / 48000);
}

async function main() {
  const { DEEPGRAM_API_KEY: dg } = loadEnv();
  if (!dg) throw new Error("DEEPGRAM_API_KEY missing");
  if (!existsSync(INPUT)) throw new Error(`Missing video: ${INPUT}`);
  if (!existsSync(SRT)) throw new Error(`Missing SRT: ${SRT}`);

  const segments = parseSrt(readFileSync(SRT, "utf8"));
  console.log(`${segments.length} captions from ${SRT}`);

  const dur = Number(
    run("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      INPUT,
    ]).stdout.trim(),
  );

  mkdirSync(join(WORK, "clips"), { recursive: true });
  const clipsDir = join(WORK, "clips");

  for (let i = 0; i < segments.length; i++) {
    const clip = join(clipsDir, `clip_${String(i).padStart(3, "0")}.wav`);
    process.stdout.write(`[${i + 1}/${segments.length}] ${segments[i].text.slice(0, 60)}… `);
    await deepgramSpeak(dg, segments[i].text, clip);
    const d = wavDurationSec(clip);
    console.log(`${d.toFixed(1)}s`);
    // if speech longer than slot, leave it — adelay still places at start
    await new Promise((r) => setTimeout(r, 120));
  }

  // Build filter graph
  const inputs = ["-f", "lavfi", "-t", String(dur), "-i", "anullsrc=r=24000:cl=mono"];
  const filters = [];
  const mixIns = ["[0:a]"];
  let idx = 1;
  for (let i = 0; i < segments.length; i++) {
    const clip = join(clipsDir, `clip_${String(i).padStart(3, "0")}.wav`);
    inputs.push("-i", clip);
    const delayMs = Math.round(segments[i].start * 1000);
    filters.push(`[${idx}:a]adelay=${delayMs}|${delayMs}[v${idx}]`);
    mixIns.push(`[v${idx}]`);
    idx++;
  }
  filters.push(
    `${mixIns.join("")}amix=inputs=${mixIns.length}:duration=longest:dropout_transition=0:normalize=0[vo]`,
  );
  const voWav = join(WORK, "voiceover.wav");
  run("ffmpeg", [
    "-y",
    ...inputs,
    "-filter_complex",
    filters.join(";"),
    "-map",
    "[vo]",
    "-c:a",
    "pcm_s16le",
    voWav,
  ]);

  mkdirSync(dirname(OUTPUT), { recursive: true });
  run("ffmpeg", [
    "-y",
    "-i",
    INPUT,
    "-i",
    voWav,
    "-filter_complex",
    "[0:a]volume=0.18[bg];[1:a]volume=1.4[vo];[bg][vo]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]",
    "-map",
    "0:v",
    "-map",
    "[a]",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-shortest",
    "-movflags",
    "+faststart",
    OUTPUT,
  ]);

  console.log(`\nDone → ${OUTPUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
