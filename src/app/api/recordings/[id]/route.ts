import { NextResponse } from "next/server";
import { readUploadedRecording } from "@/lib/upload-store";

/** Serves an uploaded test recording, or a short beep for seed/demo rows. */
export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const uploaded = readUploadedRecording(id);
  if (uploaded) {
    return new NextResponse(new Uint8Array(uploaded.bytes), {
      headers: {
        "Content-Type": uploaded.mime,
        "Content-Length": String(uploaded.bytes.length),
        "Cache-Control": "private, max-age=3600",
      },
    });
  }

  const sampleRate = 8000;
  const seconds = 3;
  const samples = sampleRate * seconds;
  const dataSize = samples * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples; i++) {
    const env = Math.min(1, i / 400, (samples - i) / 400);
    const v = Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 0.25 * env;
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  return new NextResponse(buf, {
    headers: {
      "Content-Type": "audio/wav",
      "Content-Length": String(buf.length),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
