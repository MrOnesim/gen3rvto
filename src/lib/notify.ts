import { SITE_URL } from "./site";

type Mail = { subject: string; text: string };

export async function sendMail({ subject, text }: Mail): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFICATION_EMAIL;
  if (!apiKey || !to) return; // Optionnel : sans config, on stocke quand même la demande.

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "GEN3RVTO <onboarding@resend.dev>",
        to: [to],
        subject,
        text,
      }),
      cache: "no-store",
    });
    if (!response.ok) console.error("Notification email failed:", response.status);
  } catch (error) {
    console.error("Notification email error:", error);
  }
}

/**
 * Notifications des formulaires via CallMeBot (WhatsApp).
 * Nécessite CALLMEBOT_APIKEY et, optionnellement, WHATSAPP_NOTIFICATION_NUMBER.
 */
export async function notifyInquiry(details: Record<string, string | null>): Promise<void> {
  const apiKey = process.env.CALLMEBOT_APIKEY;
  if (!apiKey) return; // Sans clé, la demande reste enregistrée en base.

  const phone = process.env.WHATSAPP_NOTIFICATION_NUMBER ?? "22997257629";
  const lines = Object.entries(details)
    .filter(([, value]) => Boolean(value))
    .map(([key, value]) => `• ${key}: ${value}`);
  const text = `*NOUVELLE DEMANDE — GEN3RVTO*\n\n${lines.join("\n")}`;

  const params = new URLSearchParams({ phone, text, apikey: apiKey });

  try {
    const response = await fetch(`https://api.callmebot.com/whatsapp.php?${params.toString()}`, {
      cache: "no-store",
    });
    if (!response.ok) console.error("WhatsApp notification failed:", response.status);
  } catch (error) {
    console.error("WhatsApp notification error:", error);
  }
}

export function sendConfirmationEmail(email: string, token: string, locale: "fr" | "en"): Promise<void> {
  const link = `${SITE_URL}/api/newsletter/confirm?token=${encodeURIComponent(token)}`;
  return sendMail({
    subject: locale === "fr" ? "Confirme ton inscription 3KIP" : "Confirm your 3KIP subscription",
    text: locale === "fr"
      ? `Confirme ton inscription à la newsletter : ${link}\n\nJamais sans l'3KIP.`
      : `Confirm your newsletter subscription: ${link}\n\nNever without the 3KIP.`,
  });
}
