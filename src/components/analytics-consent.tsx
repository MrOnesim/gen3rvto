"use client";

import { useEffect, useState } from "react";
import { X, Check } from "lucide-react";
import { ConsentPreferencesLink } from "./consent-preferences-link";

export function AnalyticsConsentBanner() {
  const [show, setShow] = useState(false);
  const [consented, setConsented] = useState<"all" | "necessary" | null>(null);

  useEffect(() => {
    const consent = localStorage.getItem("analytics_consent");
    if (!consent) {
      setShow(true);
    } else {
      setConsented(consent as "all" | "necessary");
    }
  }, []);

  async function handleConsent(choice: "all" | "necessary") {
    localStorage.setItem("analytics_consent", choice);
    setConsented(choice);
    setShow(false);

    try {
      await fetch("/api/analytics/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consent: choice === "all" }),
        keepalive: true,
      });
    } catch {}
  }

  if (!show) return null;

  return (
    <>
      <style jsx>{`
        .banner { position: fixed; bottom: 24px; left: 24px; right: 24px; maxWidth: 640px; margin: 0 auto; zIndex: 9999; background: var(--panel); border: 1px solid var(--border); borderRadius: 12px; padding: 20px 24px; boxShadow: 0 8px 32px rgba(0,0,0,0.4); animation: slideUp 0.3s ease; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .bannerContent { display: flex; flexDirection: column; gap: 16px; }
        .bannerText { fontSize: 14px; lineHeight: 1.6; color: var(--text); }
        .bannerText strong { color: var(--text); }
        .bannerActions { display: flex; gap: 12px; flexWrap: wrap; }
        .btn { padding: 12px 20px; borderRadius: 8px; fontSize: 14px; fontWeight: 600; cursor: pointer; transition: all 0.2s; border: none; }
        .btnPrimary { background: var(--brand); color: white; }
        .btnPrimary:hover { background: #ff3d3d; }
        .btnSecondary { background: var(--bg); color: var(--text); border: 1px solid var(--border); }
        .btnSecondary:hover { borderColor: var(--brand); }
        .link { fontSize: 13px; color: var(--muted); textAlign: center; }
        .link a { color: var(--brand); textDecoration: underline; }
      `}</style>

      <div className="banner" role="dialog" aria-labelledby="consentTitle" aria-describedby="consentDesc">
        <div className="bannerContent">
          <div>
            <h3 id="consentTitle" style={{ margin: "0 0 8px", fontSize: "16px", fontWeight: 700 }}>Cookies &amp; Analytics</h3>
            <p id="consentDesc" className="bannerText">
              Nous utilisons des cookies pour mesurer l'audience du site (pages vues, pays, appareil) via notre propre solution hébergée en Europe, sans tierce partie.
              <br /><br />
              <strong>Accepter</strong> : nous collecteons des statistiques anonymes pour améliorer le site.
              <br />
              <strong>Refuser</strong> : aucun suivi n'est effectué, un cookie <code style={{ fontSize: "12px" }}>analytics_optout</code> est posé pour mémoriser votre choix.
            </p>
          </div>
          <div className="bannerActions">
            <button onClick={() => handleConsent("all")} className="btn btnPrimary">Tout accepter</button>
            <button onClick={() => handleConsent("necessary")} className="btn btnSecondary">Refuser</button>
          </div>
          <p className="link">
            Vous pouvez changer d'avis à tout moment via le bouton <ConsentPreferencesLink /> en bas de page.
          </p>
        </div>
      </div>
    </>
  );
}
