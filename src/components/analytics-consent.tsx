"use client";

import { useSyncExternalStore } from "react";
import { ConsentPreferencesLink } from "./consent-preferences-link";

const CONSENT_CHANGE_EVENT = "analytics-consent-change";

function subscribeToConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_CHANGE_EVENT, callback);
  };
}

function getConsentSnapshot() {
  return localStorage.getItem("analytics_consent") ?? "unset";
}

function getServerConsentSnapshot() {
  return "pending";
}

export function AnalyticsConsentBanner() {
  const consent = useSyncExternalStore(
    subscribeToConsent,
    getConsentSnapshot,
    getServerConsentSnapshot,
  );
  const show = consent === "unset";

  async function handleConsent(choice: "all" | "necessary") {
    localStorage.setItem("analytics_consent", choice);
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));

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
        .banner {
          position: fixed;
          bottom: 24px;
          left: 24px;
          right: 24px;
          max-width: 620px;
          max-height: calc(100svh - 32px);
          box-sizing: border-box;
          overflow-y: auto;
          margin: 0 auto;
          z-index: 9999;
          background: #ffffff;
          border: 2px solid #ef2828;
          border-radius: 12px;
          padding: 22px 24px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
          animation: slideUp 0.3s ease;
          color: #111111;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .banner-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 10px;
        }
        .banner-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #ef2828;
        }
        .banner-title {
          margin: 0;
          font-size: 17px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .banner-text {
          margin: 0;
          font-size: 13px;
          line-height: 1.65;
          color: #333333;
        }
        .banner-text strong { color: #c81e1e; }
        .banner-text code {
          background: #f2f1ed;
          padding: 1px 5px;
          border-radius: 3px;
          font-size: 12px;
        }
        .banner-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 18px;
        }
        .btn {
          padding: 12px 20px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          flex: 1;
          min-width: 140px;
        }
        .btn-accept {
          background: #ef2828;
          color: #ffffff;
          border: 2px solid #ef2828;
        }
        .btn-accept:hover {
          background: #c81e1e;
          border-color: #c81e1e;
        }
        .btn-refuse {
          background: #ffffff;
          color: #c81e1e;
          border: 2px solid #ef2828;
        }
        .btn-refuse:hover {
          background: #f2f1ed;
        }
        .banner-foot {
          margin: 16px 0 0;
          font-size: 11px;
          color: #666666;
          text-align: center;
        }
        @media (max-width: 480px) {
          .banner {
            left: 12px;
            right: 12px;
            bottom: calc(16px + env(safe-area-inset-bottom));
            padding: 18px 16px;
          }
          .btn {
            min-width: 120px;
            padding: 12px 14px;
          }
        }
      `}</style>

      <div className="banner" role="dialog" aria-labelledby="consentTitle" aria-describedby="consentDesc">
        <div className="banner-header">
          <span className="banner-dot" aria-hidden="true" />
          <h3 id="consentTitle" className="banner-title">Cookies &amp; Analytics</h3>
        </div>
        <p id="consentDesc" className="banner-text">
          Nous mesurons l&apos;audience du site (pages vues, pays, appareil) avec notre propre solution hébergée en Europe, sans tiers.
          <br /><br />
          <strong>Accepter</strong> : statistiques anonymes pour améliorer le site.
          <br />
          <strong>Refuser</strong> : aucun suivi, un cookie <code>analytics_optout</code> mémorise votre choix.
        </p>
        <div className="banner-actions">
          <button type="button" onClick={() => handleConsent("all")} className="btn btn-accept">
            Tout accepter
          </button>
          <button type="button" onClick={() => handleConsent("necessary")} className="btn btn-refuse">
            Refuser
          </button>
        </div>
        <p className="banner-foot">
          Changez d&apos;avis à tout moment via <ConsentPreferencesLink className="text-[#c81e1e] hover:text-[#ef2828]" /> dans le pied de page.
        </p>
      </div>
    </>
  );
}
