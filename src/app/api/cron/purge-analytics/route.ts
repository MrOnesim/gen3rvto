export const runtime = "nodejs";

import { db } from "@/db";
import { pageViews, sessions, visitors, consentLogs } from "@/db/schema";
import { lt, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

// This endpoint should be called by a cron job (Vercel Cron or external)
// Retention: 13 months (configurable via env)
const RETENTION_MONTHS = parseInt(process.env.ANALYTICS_RETENTION_MONTHS || "13", 10);

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  if (!db) {
    return NextResponse.json({ error: "Base de données non configurée" }, { status: 503 });
  }

  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - RETENTION_MONTHS);

  try {
    // Delete old page views
    const deletedPageViews = await db.delete(pageViews).where(lt(pageViews.viewedAt, cutoff));
    
    // Delete old sessions
    const deletedSessions = await db.delete(sessions).where(lt(sessions.startedAt, cutoff));
    
    // Delete old consent logs
    const deletedConsentLogs = await db.delete(consentLogs).where(lt(consentLogs.createdAt, cutoff));
    
    // Optionally: remove visitors with no remaining page views and older than retention
    // (Keep visitors who have recent activity)
    const visitorCutoff = new Date();
    visitorCutoff.setMonth(visitorCutoff.getMonth() - RETENTION_MONTHS);
    
    // Find visitors with no page views since cutoff
    const orphanVisitors = await db.execute(sql`
      DELETE FROM visitors v
      WHERE v.last_seen < ${visitorCutoff}
      AND NOT EXISTS (
        SELECT 1 FROM page_views pv WHERE pv.visitor_id = v.id AND pv.viewed_at >= ${visitorCutoff}
      )
      AND NOT EXISTS (
        SELECT 1 FROM sessions s WHERE s.visitor_id = v.id AND s.started_at >= ${visitorCutoff}
      )
    `);

    return NextResponse.json({
      ok: true,
      deleted: {
        pageViews: deletedPageViews.rowCount ?? 0,
        sessions: deletedSessions.rowCount ?? 0,
        consentLogs: deletedConsentLogs.rowCount ?? 0,
        visitors: 0, // pg doesn't return count easily from raw SQL
      },
      retentionMonths: RETENTION_MONTHS,
      cutoff: cutoff.toISOString(),
    });
  } catch (error) {
    console.error("Analytics purge error:", error);
    return NextResponse.json({ error: "Erreur lors de la purge" }, { status: 500 });
  }
}
