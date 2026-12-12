"use client";

export function ConsentPreferencesLink() {
  function openPreferences() {
    localStorage.removeItem("analytics_consent");
    window.location.reload();
  }

  return (
    <button
      type="button"
      onClick={openPreferences}
      className="text-[#9a9a9a] underline hover:text-white transition-colors"
    >
      Préférences de confidentialité
    </button>
  );
}
