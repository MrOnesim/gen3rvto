import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Configuration
const TRACKING_ENABLED = process.env.ANALYTICS_ENABLED !== "false";
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const IP_SALT = process.env.ANALYTICS_IP_SALT || "gen3rvto-analytics-salt-2024";
const UA_SALT = process.env.ANALYTICS_UA_SALT || "gen3rvto-ua-salt-2024";

// Helper: hash using Web Crypto API (Edge Runtime compatible)
async function hashString(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

// Helper: hash IP (anonymization - keep only first 3 octets for IPv4, 80 bits for IPv6)
async function hashIp(ip: string): Promise<string> {
  // Anonymize: keep only network portion
  let anonymized = ip;
  if (ip.includes(".")) {
    // IPv4: zero out last octet
    const parts = ip.split(".");
    if (parts.length === 4) parts[3] = "0";
    anonymized = parts.join(".");
  } else if (ip.includes(":")) {
    // IPv6: zero out last 48 bits (keep first 80 bits)
    const parts = ip.split(":");
    if (parts.length >= 5) {
      for (let i = 5; i < parts.length; i++) parts[i] = "0000";
    }
    anonymized = parts.join(":");
  }
  return hashString(anonymized + IP_SALT);
}

// Helper: hash User-Agent
async function hashUa(ua: string): Promise<string> {
  return hashString(ua + UA_SALT);
}

// Helper: parse basic device/browser/OS from User-Agent
function parseUserAgent(ua: string): { deviceType: string; browser: string; os: string } {
  const lowerUa = ua.toLowerCase();
  let deviceType = "desktop";
  if (/(mobile|android|iphone|ipad|phone)/.test(lowerUa)) deviceType = "mobile";
  else if (/(tablet|ipad)/.test(lowerUa)) deviceType = "tablet";

  let browser = "unknown";
  if (lowerUa.includes("edg/")) browser = "edge";
  else if (lowerUa.includes("chrome/") || lowerUa.includes("crios/")) browser = "chrome";
  else if (lowerUa.includes("firefox/") || lowerUa.includes("fxios/")) browser = "firefox";
  else if (lowerUa.includes("safari/") && !lowerUa.includes("chrome")) browser = "safari";
  else if (lowerUa.includes("opera/") || lowerUa.includes("opr/")) browser = "opera";

  let os = "unknown";
  if (lowerUa.includes("windows nt")) os = "windows";
  else if (lowerUa.includes("mac os x") || lowerUa.includes("macos")) os = "macos";
  else if (lowerUa.includes("iphone") || lowerUa.includes("ipad")) os = "ios";
  else if (lowerUa.includes("android")) os = "android";
  else if (lowerUa.includes("linux")) os = "linux";

  return { deviceType, browser, os };
}

// In-memory session store (for middleware - use Redis in production for multi-instance)
const sessionStore = new Map<string, { visitorId: number; sessionId: number; startedAt: number; lastActivity: number; pageViews: number }>();

function getOrCreateSession(visitorId: number, ipHash: string, uaHash: string): { sessionId: number; isNew: boolean } {
  const key = visitorId + ":" + ipHash + ":" + uaHash;
  const now = Date.now();
  const existing = sessionStore.get(key);

  if (existing && now - existing.lastActivity < SESSION_TIMEOUT_MS) {
    existing.lastActivity = now;
    existing.pageViews += 1;
    return { sessionId: existing.sessionId, isNew: false };
  }

  // Clean old sessions periodically
  if (sessionStore.size > 10000) {
    for (const [k, v] of sessionStore) {
      if (now - v.lastActivity > SESSION_TIMEOUT_MS * 2) sessionStore.delete(k);
    }
  }

  // Create new session
  const tempSessionId = Date.now() + Math.floor(Math.random() * 1000);
  sessionStore.set(key, { visitorId, sessionId: tempSessionId, startedAt: now, lastActivity: now, pageViews: 1 });
  return { sessionId: tempSessionId, isNew: true };
}

export async function middleware(request: NextRequest) {
  // Skip tracking for static assets, API routes (except health), and admin
  const pathname = request.nextUrl.pathname;
  if (
    pathname.startsWith("/_next") ||
    (pathname.startsWith("/api/") && !pathname.startsWith("/api/health")) ||
    pathname.startsWith("/admin") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname.endsWith(".svg") ||
    pathname.endsWith(".png") ||
    pathname.endsWith(".jpg") ||
    pathname.endsWith(".webp") ||
    pathname.endsWith(".avif")
  ) {
    return NextResponse.next();
  }

  // Check opt-out cookie
  const optOut = request.cookies.get("analytics_optout")?.value === "true";

  // Get client info
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
             request.headers.get("x-real-ip") ||
             "unknown";
  const ua = request.headers.get("user-agent") || "unknown";
  const referrer = request.headers.get("referer") || "";
  const country = request.headers.get("x-vercel-ip-country") || undefined;
  const city = request.headers.get("x-vercel-ip-city") || undefined;
  const region = request.headers.get("x-vercel-ip-country-region") || undefined;
  const timezone = request.headers.get("x-vercel-ip-timezone") || undefined;

  const ipHash = await hashIp(ip);
  const uaHash = await hashUa(ua);
  const { deviceType, browser, os } = parseUserAgent(ua);

  // Extract UTM params
  const url = new URL(request.url);
  const utmSource = url.searchParams.get("utm_source") || undefined;
  const utmMedium = url.searchParams.get("utm_medium") || undefined;
  const utmCampaign = url.searchParams.get("utm_campaign") || undefined;
  const utmContent = url.searchParams.get("utm_content") || undefined;

  // Fire-and-forget tracking via API route (non-blocking)
  if (!optOut) {
    const trackingData = {
      ipHash,
      uaHash,
      country,
      city,
      region,
      timezone,
      path: pathname,
      referrer: referrer || undefined,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      deviceType,
      browser,
      os,
    };

    fetch(new URL("/api/analytics/track", request.url), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(trackingData),
      keepalive: true,
    }).catch(() => {}); // Silently fail - tracking must never break the page
  }

  const response = NextResponse.next();

  // Set/refresh session cookie for session continuity
  if (!optOut && !request.cookies.get("analytics_session")) {
    const sessionId = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    response.cookies.set("analytics_session", sessionId, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: "/",
    });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)",
  ],
};
