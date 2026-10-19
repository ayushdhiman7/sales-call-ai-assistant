import { mkdirSync, writeFileSync, readFileSync, existsSync } from "fs";
import { join } from "path";

const DIR = join(process.cwd(), ".data", "recordings");

function ensureDir(): void {
  mkdirSync(DIR, { recursive: true });
}

export function saveUploadedRecording(
  id: string,
  bytes: Buffer,
  mime: string,
): string {
  ensureDir();
  const ext = extForMime(mime);
  const filename = `${id}${ext}`;
  writeFileSync(join(DIR, filename), bytes);
  writeFileSync(join(DIR, `${id}.meta.json`), JSON.stringify({ mime, filename }));
  return `/api/recordings/${id}`;
}

export function readUploadedRecording(
  id: string,
): { bytes: Buffer; mime: string } | null {
  const metaPath = join(DIR, `${id}.meta.json`);
  if (!existsSync(metaPath)) return null;
  try {
    const meta = JSON.parse(readFileSync(metaPath, "utf8")) as {
      mime: string;
      filename: string;
    };
    const filePath = join(DIR, meta.filename);
    if (!existsSync(filePath)) return null;
    return { bytes: readFileSync(filePath), mime: meta.mime };
  } catch {
    return null;
  }
}

function extForMime(mime: string): string {
  if (mime.includes("wav")) return ".wav";
  if (mime.includes("webm")) return ".webm";
  if (mime.includes("ogg")) return ".ogg";
  if (mime.includes("mp4") || mime.includes("m4a") || mime.includes("aac"))
    return ".m4a";
  return ".mp3";
}
