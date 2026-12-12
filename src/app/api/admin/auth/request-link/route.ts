export const runtime = "nodejs";

import { randomBytes } from "node:crypto";
import { db } from "@/db";
import { adminUsers, adminLoginTokens } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { sendMail } from "@/lib/notify";

const TOKEN_EXPIRY_HOURS = 2;
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://gen3rvto.vercel.app";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase();

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });
    }

    if (!db) {
      return NextResponse.json({ error: "Base de données non configurée." }, { status: 503 });
    }

    // Find or create admin user
    let adminUser = await db.query.adminUsers.findFirst({
      where: eq(adminUsers.email, email),
    });

    if (!adminUser) {
      // Only allow predefined admin emails - add yours here
      const allowedAdmins = [
        "booking@gen3rvto.com",
        "gracaonesim@gmail.com", // your email from git config
      ];
      if (!allowedAdmins.includes(email)) {
        return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
      }
      const inserted = await db.insert(adminUsers).values({ email, name: email.split("@")[0] }).returning({ id: adminUsers.id });
      adminUser = { id: inserted[0].id, email, name: email.split("@")[0], createdAt: new Date(), lastLogin: null };
    }

    // Create magic token
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

    await db.insert(adminLoginTokens).values({
      adminUserId: adminUser.id,
      token,
      expiresAt,
    });

    // Send magic link email
    const loginUrl = `${BASE_URL}/admin/auth/verify?token=${token}`;
    await sendMail({
      subject: "Connexion Admin — GEN3RVTO",
      text: `Bonjour,\n\nCliquez sur ce lien pour accéder à l'administration :\n${loginUrl}\n\nCe lien expire dans ${TOKEN_EXPIRY_HOURS} heures.\n\nSi vous n'avez pas demandé cette connexion, ignorez cet e-mail.\n\n— Équipe GEN3RVTO`,
    });

    return NextResponse.json({ ok: true, message: "Lien de connexion envoyé." });
  } catch {
    return NextResponse.json({ error: "Impossible d'envoyer le lien." }, { status: 500 });
  }
}
