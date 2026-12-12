import { db } from "@/db";
import { visitors, sessions, pageViews } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type TrackPayload = {
  ipHash: string;
  uaHash: string;
  country?: string;
  city?: string;
  region?: string;
  timezone?: string;
  path: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  deviceType: string;
  browser: string;
  os: string;
};

function generateSessionId(): number {
  return Date.now() + Math.floor(Math.random() * 1000);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TrackPayload;
    if (!body || !body.ipHash || !body.uaHash) {
      return NextResponse.json({ ok: true }); // Silent success for invalid payloads
    }

    if (!db) {
      return NextResponse.json({ ok: true }); // DB not configured, silent success
    }

    // 1. Find or create visitor
    let visitor = await db.query.visitors.findFirst({
      where: and(
        eq(visitors.ipHash, body.ipHash),
        eq(visitors.uaHash, body.uaHash)
      ),
    });

    let visitorId: number;
    let isNewVisitor = false;

    if (visitor) {
      visitorId = visitor.id;
      // Update last_seen and increment page_views_count
      await db.update(visitors)
        .set({
          lastSeen: new Date(),
          pageViewsCount: (visitor.pageViewsCount ?? 0) + 1,
          // Update geo info if we have better data
          ...(body.country && { country: body.country }),
          ...(body.city && { city: body.city }),
          ...(body.region && { region: body.region }),
          ...(body.timezone && { timezone: body.timezone }),
        })
        .where(eq(visitors.id, visitorId));
    } else {
      isNewVisitor = true;
      const inserted = await db.insert(visitors).values({
        ipHash: body.ipHash,
        uaHash: body.uaHash,
        country: body.country,
        city: body.city,
        region: body.region,
        timezone: body.timezone,
        pageViewsCount: 1,
      }).returning({ id: visitors.id });
      visitorId = inserted[0].id;
    }

    // 2. Handle session
    // For simplicity, we create a session per visit (30 min timeout handled client-side)
    // In production, you'd want to check for existing active session
    let sessionId: number | null = null;
    if (!isNewVisitor) {
      // Check for recent session (last 30 min)
      const recentSession = await db.query.sessions.findFirst({
        where: and(
          eq(sessions.visitorId, visitorId),
          // started_at > now - 30 minutes
        ),
        orderBy: desc(sessions.startedAt),
      });
      if (recentSession) {
        sessionId = Number(recentSession.id);
        // Update session: increment page_views, update exit_path
        await db.update(sessions)
          .set({
            pageViews: (recentSession.pageViews ?? 1) + 1,
            exitPath: body.path,
            endedAt: new Date(),
          })
          .where(eq(sessions.id, recentSession.id));
      }
    }

    if (!sessionId) {
      // Create new session
      const inserted = await db.insert(sessions).values({
        visitorId,
        entryPath: body.path,
        referrer: body.referrer,
        utmSource: body.utmSource,
        utmMedium: body.utmMedium,
        utmCampaign: body.utmCampaign,
      }).returning({ id: sessions.id });
      sessionId = Number(inserted[0].id);
    }

    // 3. Record page view
    await db.insert(pageViews).values({
      visitorId,
      sessionId,
      path: body.path,
      referrer: body.referrer,
      utmSource: body.utmSource,
      utmMedium: body.utmMedium,
      utmCampaign: body.utmCampaign,
      utmContent: body.utmContent,
      deviceType: body.deviceType,
      browser: body.browser,
      os: body.os,
    });

    return NextResponse.json({ ok: true, visitorId, sessionId, isNewVisitor });
  } catch {
    // Never fail tracking - silent success
    return NextResponse.json({ ok: true });
  }
}
