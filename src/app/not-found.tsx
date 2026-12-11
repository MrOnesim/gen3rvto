import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main id="main" className="min-h-[70vh] grid place-items-center px-5 text-center bg-ink">
      <div>
        <p className="font-display text-[clamp(90px,20vw,220px)] leading-none text-brand">404</p>
        <h1 className="font-display uppercase text-[clamp(28px,5vw,56px)] mt-4">Perdu dans le 3KIP ?</h1>
        <p className="text-[#aaa] text-[12px] mt-3">Cette page n’existe pas ou a été déplacée.</p>
        <Link href="/" className="inline-flex mt-8 border border-[#666] px-6 py-3 text-[11px] uppercase tracking-[1.5px] hover:border-brand hover:text-brand">
          Retour à l’accueil
        </Link>
      </div>
    </main>
  );
}
