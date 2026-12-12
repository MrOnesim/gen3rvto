export const runtime = "nodejs";

import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { NextResponse } from "next/server";
import { isHoneypotFilled, rateLimit, readJsonBody, textField } from "@/lib/api";
import { notifyInquiry } from "@/lib/notify";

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

  const name = textField(body.name, 160);
  const email = textField(body.email, 320)?.toLowerCase();
  const message = textField(body.message, 5000);

  if (!name || !email || !emailPattern.test(email) || !message) {
    return NextResponse.json({ error: "Merci de compléter les champs obligatoires." }, { status: 400 });
  }

  if (!db) {
    return NextResponse.json({ error: "Le service de messagerie n’est pas configuré." }, { status: 503 });
  }

  const type = body.type === "contact" ? "contact" : "booking";
  const organization = textField(body.organization, 200) ?? null;
  const eventDate = textField(body.eventDate, 40) ?? null;
  const city = textField(body.city, 120) ?? null;

  try {
    await db.insert(inquiries).values({
      type,
      name,
      email,
      organization,
      eventDate,
      city,
      message,
    });
    await notifyInquiry({ Type: type, Nom: name, Email: email, Organisation: organization, "Date": eventDate, Ville: city, Message: message.slice(0, 2000) });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Impossible d’envoyer la demande." }, { status: 500 });
  }
}
