import type { Metadata } from "next";
import { BookingPageContent } from "@/components/pages/booking";
import { copy } from "@/lib/copy";
import { alternatesFor } from "@/lib/site";

export const metadata: Metadata = {
  alternates: alternatesFor("/booking", "en"),
  title: "Booking & Contact",
  description: "Booking, live dates, 3KIP store, FAQ and contact for GEN3RVTO. Festival, concert, media or collaboration.",
};

const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: copy.en.faq.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function EnBookingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData).replace(/</g, "\\u003c") }}
      />
      <BookingPageContent t={copy.en} lang="en" />
    </>
  );
}
