import { isIP } from "node:net";

export function origemPermitida(headers: Pick<Headers, "get">, authUrl = process.env.AUTH_URL) {
  const origin = headers.get("origin");
  if (!origin || !authUrl) return false;
  try {
    return origin === new URL(authUrl).origin;
  } catch {
    return false;
  }
}

export function enderecoCliente(headers: Pick<Headers, "get">, ambiente: Record<string, string | undefined> = process.env) {
  const header = ambiente.VERCEL === "1" ? "x-vercel-forwarded-for"
    : ambiente.AUTH_TRUST_PROXY === "true" ? "x-forwarded-for" : null;
  const forwarded = header ? headers.get(header)?.split(",").at(-1)?.trim() : undefined;
  return forwarded && isIP(forwarded) ? forwarded : "unknown";
}

const windowMs = 15 * 60 * 1000;
const maxBuckets = 10_000;

export function criarLimitadorLogin(clock = Date.now) {
  const buckets = new Map<string, { attempts: number; expires: number }>();
  let nextCleanup = 0;

  return (email: string, ip: string) => {
    const now = clock();
    if (now >= nextCleanup) {
      for (const [key, entry] of buckets) if (entry.expires <= now) buckets.delete(key);
      nextCleanup = now + windowMs;
    }

    const keys = [[`email:${email}`, 5], [`ip:${ip}`, 30]] as const;
    const entries = keys.map(([key, limit]) => {
      const existing = buckets.get(key);
      const bucket = existing && existing.expires > now ? existing : undefined;
      return { key, limit, bucket };
    });

    if (entries.some(({ bucket, limit }) => bucket && bucket.attempts >= limit) ||
        buckets.size + entries.filter(({ key }) => !buckets.has(key)).length > maxBuckets) return false;

    for (const { key, bucket } of entries) {
      buckets.set(key, bucket
        ? { ...bucket, attempts: bucket.attempts + 1 }
        : { attempts: 1, expires: now + windowMs });
    }
    return true;
  };
}
