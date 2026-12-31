let tokenCache: string | null = null;

/** Authorization header for direct browser -> API calls. */
export async function authHeaders(): Promise<Record<string, string>> {
  if (!tokenCache) {
    try {
      const res = await fetch("/api/access-token", { cache: "no-store" });
      tokenCache = (await res.json())?.token ?? null;
    } catch {
      tokenCache = null;
    }
  }
  return tokenCache ? { Authorization: tokenCache } : {};
}
