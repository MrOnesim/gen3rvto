const MAX_BODY_BYTES = 16 * 1024;

// Repli local si aucun store partagé n'est configuré.
const localBuckets = new Map<string, { count: number; resetAt: number }>();

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

function localRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = localBuckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    if (localBuckets.size > 5000) {
      for (const [ip, value] of localBuckets) {
        if (now >= value.resetAt) localBuckets.delete(ip);
      }
    }
    localBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export async function rateLimit(request: Request, limit = 5, windowMs = 60_000): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    const key = `rl:${clientIp(request)}`;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const response = await fetch(`${url}/incr/${encodeURIComponent(key)}`, {
        method: "POST",
        headers,
        cache: "no-store",
      });
      const data = (await response.json()) as { result?: number };
      const count = Number(data.result ?? 0);
      if (count === 1) {
        await fetch(`${url}/expire/${encodeURIComponent(key)}/${Math.ceil(windowMs / 1000)}`, {
          method: "POST",
          headers,
          cache: "no-store",
        });
      }
      return count <= limit;
    } catch (error) {
      console.error("Rate limit store unavailable, using local fallback:", error);
    }
  }

  return localRateLimit(`local:${clientIp(request)}`, limit, windowMs);
}

export async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return null;

  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return null;

  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function textField(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : undefined;
}

export function isHoneypotFilled(body: Record<string, unknown>): boolean {
  return textField(body.website, 200) !== undefined;
}
