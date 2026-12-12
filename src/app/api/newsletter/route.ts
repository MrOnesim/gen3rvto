export const runtime = "nodejs";

import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { NextResponse } from "next/server";
import { isHoneypotFilled, rateLimit, readJsonBody, textField } from "@/lib/api";
import { sendConfirmationEmail } from "@/lib/notify";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!(await rateLimit(request, 5, 60_000))) {
    return NextResponse.json({ error: "Trop de requêtes. Réessayez dans une minute." }, { status: 429 });
  }

  let body: Record<string, unknown> | null;
  try {
    body = await readJsonBody(request);
  } catch {
    body = null;
  }
  if (!body) {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (isHoneypotFilled(body)) {
    return NextResponse.json({ ok: true });
  }

  const email = textField(body.email, 320)?.toLowerCase();
  if (!email || !emailPattern.test(email)) {
    return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });
  }
  if (body.consent !== true) {
    return NextResponse.json({ error: "Votre consentement est requis." }, { status: 400 });
  }

  if (!db) {
    return NextResponse.json({ error: "Le service d’inscription n’est pas configuré." }, { status: 503 });
  }

  const locale = body.locale === "en" ? "en" : "fr";
  const token = randomUUID();

  try {
    await db.insert(newsletterSubscribers).values({
      email,
      locale,
      confirmationToken: token,
      consentAt: new Date(),
    }).onConflictDoUpdate({
      target: newsletterSubscribers.email,
      set: { locale, confirmationToken: token, confirmedAt: null, consentAt: new Date() },
    });
    await sendConfirmationEmail(email, token, locale);
    return NextResponse.json({ ok: true, notice: "Confirmation requise" });
  } catch {
    return NextResponse.json({ error: "Service momentanément indisponible." }, { status: 500 });
  }
}
