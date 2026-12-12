export const runtime = "nodejs";

import { db } from "@/db";
import { consentLogs } from "@/db/schema";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { consent: boolean };
    const consented = body.consent === true;

    if (!db) {
      return NextResponse.json({ ok: true });
    }

    // Log consent (we don't have visitor_id here without a session cookie, that's okay)
    await db.insert(consentLogs).values({
      consented,
      consentType: consented ? "all" : "necessary",
      ipHash: "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true }); // Silent success
  }
}
