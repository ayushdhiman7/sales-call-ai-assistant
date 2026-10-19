import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const force = process.argv.includes("force") ? "?force=1" : "";

const envPath = resolve(root, ".env.local");
const token = existsSync(envPath)
  ? readFileSync(envPath, "utf8").match(/^DEMO_ADMIN_TOKEN=(.*)$/m)?.[1]?.trim()
  : undefined;

let res;
try {
  res = await fetch(`${BASE}/api/dev/seed${force}`, {
    method: "POST",
    headers: token ? { "x-demo-token": token } : {},
  });
} catch (err) {
  console.error(
    `Could not reach ${BASE}. Start the app first (npm run dev), then re-run seed.`,
  );
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}

const text = await res.text();
let data;
try {
  data = text ? JSON.parse(text) : null;
} catch {
  console.error(`Seed endpoint returned non-JSON (HTTP ${res.status}):`);
  console.error(text.slice(0, 500) || "(empty body)");
  process.exit(1);
}

if (!data) {
  console.error(`Seed endpoint returned empty body (HTTP ${res.status}). Is npm run dev running?`);
  process.exit(1);
}

console.log(JSON.stringify(data, null, 2));
if (!res.ok) process.exit(1);
