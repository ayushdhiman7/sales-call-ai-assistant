/**
 * Demo safety gate for admin-ish endpoints (seed, simulate call).
 * Allowed on localhost, or when the request carries DEMO_ADMIN_TOKEN.
 */
export function allowLocalOrToken(request: Request): boolean {
  const host = new URL(request.url).hostname;
  if (host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0") {
    return true;
  }
  const token = process.env.DEMO_ADMIN_TOKEN;
  const provided = request.headers.get("x-demo-token");
  return Boolean(token && provided && provided === token);
}
