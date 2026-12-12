"use client";

export function ConsentPreferencesLink({ className = "" }: { className?: string }) {
  function openPreferences() {
    localStorage.removeItem("analytics_consent");
    window.location.reload();
  }

  return (
    <button
      type="button"
      onClick={openPreferences}
      className={`underline transition-colors ${className || "text-[#9a9a9a] hover:text-white"}`}
    >
      Préférences de confidentialité
    </button>
  );
}
