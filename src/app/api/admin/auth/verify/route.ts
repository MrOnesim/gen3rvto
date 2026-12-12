export const runtime = "nodejs";

import { randomBytes } from "node:crypto";
import { db } from "@/db";
import { adminUsers, adminLoginTokens } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const SESSION_COOKIE = "admin_session";
const SESSION_DAYS = 30;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/admin/login?error=invalid_token", url.origin));
  }

  if (!db) {
    return NextResponse.redirect(new URL("/admin/login?error=db_unavailable", url.origin));
  }

  try {
    // Find valid token
    const loginToken = await db.query.adminLoginTokens.findFirst({
      where: and(
        eq(adminLoginTokens.token, token),
        // expires_at > now
      ),
    });

    if (!loginToken || new Date(loginToken.expiresAt) < new Date()) {
      return NextResponse.redirect(new URL("/admin/login?error=expired", url.origin));
    }

    if (loginToken.usedAt) {
      return NextResponse.redirect(new URL("/admin/login?error=already_used", url.origin));
    }

    // Mark token as used
    await db.update(adminLoginTokens)
      .set({ usedAt: new Date() })
      .where(eq(adminLoginTokens.token, token));

    // Update admin user last login
    await db.update(adminUsers)
      .set({ lastLogin: new Date() })
      .where(eq(adminUsers.id, loginToken.adminUserId));

    // Create session cookie
    const sessionValue = `${loginToken.adminUserId}:${randomBytes(32).toString("hex")}`;
    const cookieStore = await cookies();
    cookieStore.set("admin_session", sessionValue, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });

    // Redirect to admin dashboard
    return NextResponse.redirect(new URL("/admin", url.origin));
  } catch {
    return NextResponse.redirect(new URL("/admin/login?error=server_error", url.origin));
  }
}
