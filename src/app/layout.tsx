import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { LangProvider } from "@/components/lang";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { WhatsappFab } from "@/components/whatsapp-fab";
import { YouTubeMiniPlayer } from "@/components/youtube-mini-player";
import { AnalyticsConsentBanner } from "@/components/analytics-consent";
import { videos } from "@/components/data";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: SITE_URL },
  title: { default: "GEN3RVTO — Site officiel | 3KIP", template: "%s | GEN3RVTO" },
  description: "Site officiel de GEN3RVTO, artiste rap et trap béninois à Cotonou. Musique, clips, actualités, concerts et booking. Jamais Sans L’3KIP.",
  keywords: ["GEN3RVTO", "3KIP", "Rap béninois", "Trap béninoise", "Melo Trap", "Drill", "Hip-Hop Afrique", "Artiste béninois", "Cotonou", "Bénin", "Musique urbaine"],
  authors: [{ name: "GEN3RVTO" }],
  creator: "GEN3RVTO",
  openGraph: {
    type: "website", locale: "fr_FR", alternateLocale: "en_US", siteName: "GEN3RVTO",
    title: "GEN3RVTO — Jamais Sans L’3KIP", description: "L’univers officiel de GEN3RVTO, artiste béninois.",
  },
  twitter: { card: "summary_large_image", title: "GEN3RVTO — 3KIP", description: "Rap · Trap · Melo Trap · Drill" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#050505", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');if(location.pathname.startsWith('/en'))document.documentElement.lang='en';" }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-brand-surface focus:px-4 focus:py-2 focus:text-[12px] focus:text-white"
        >
          Aller au contenu
        </a>
        <LangProvider>
          <Header />
          {children}
          <Footer />
          <WhatsappFab />
          {videos.length > 0 && (
            <YouTubeMiniPlayer tracks={videos.map((v) => ({ id: v.youtubeId, title: v.title, cover: v.cover }))} />
          )}
          <AnalyticsConsentBanner />
        </LangProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
