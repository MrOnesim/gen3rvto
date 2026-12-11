import type { Metadata } from "next";
import { BookingPageContent } from "@/components/pages/booking";
import { copy } from "@/lib/copy";
import { alternatesFor } from "@/lib/site";

export const metadata: Metadata = {
  alternates: alternatesFor("/booking"),
  title: "Booking & Contact",
  description: "Booking, dates live, boutique 3KIP, FAQ et contact de GEN3RVTO. Festival, concert, média ou collaboration.",
};

const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: copy.fr.faq.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function BookingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData).replace(/</g, "\\u003c") }}
      />
      <BookingPageContent t={copy.fr} lang="fr" />
    </>
  );
}
