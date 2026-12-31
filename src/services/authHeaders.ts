/**
 * Authorization header for direct browser -> API calls.
 *
 * The token is fetched fresh on every call (only concurrent calls share
 * one in-flight request). It is deliberately NOT cached: a forever-cache
 * kept sending the previous account's token after logout/login or token
 * refresh until a full page reload.
 */
let inFlight: Promise<string | null> | null = null;

async function fetchToken(): Promise<string | null> {
  try {
    const res = await fetch("/api/access-token", { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json())?.token || null;
  } catch {
    return null;
  }
}

export async function authHeaders(): Promise<Record<string, string>> {
  if (!inFlight) {
    inFlight = fetchToken().finally(() => {
      inFlight = null;
    });
  }
  const token = await inFlight;
  return token ? { Authorization: token } : {};
}
