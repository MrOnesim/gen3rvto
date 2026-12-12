export const runtime = "nodejs";

import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { SITE_URL } from "@/lib/site";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  const redirect = (status: "confirmed" | "error") =>
    Response.redirect(`${SITE_URL}/?newsletter=${status}`, 307);

  if (!token || !db) return redirect("error");

  try {
    const updated = await db.update(newsletterSubscribers)
      .set({ confirmedAt: new Date(), confirmationToken: null })
      .where(and(
        eq(newsletterSubscribers.confirmationToken, token),
        isNull(newsletterSubscribers.confirmedAt),
      ))
      .returning({ id: newsletterSubscribers.id });

    return redirect(updated.length > 0 ? "confirmed" : "error");
  } catch {
    return redirect("error");
  }
}
