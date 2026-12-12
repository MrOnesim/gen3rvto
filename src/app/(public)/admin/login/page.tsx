"use client";

import { Suspense, useState, FormEvent } from "react";
import { useSearchParams } from "next/navigation";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div style={{ padding: 24, color: "var(--muted)" }}>Chargement…</div>}>
      <AdminLoginForm />
    </Suspense>
  );
}

function AdminLoginForm() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const errorMessages: Record<string, string> = {
    invalid_token: "Lien invalide ou expiré.",
    expired: "Ce lien a expiré. Demandez-en un nouveau.",
    already_used: "Ce lien a déjà été utilisé.",
    db_unavailable: "Service temporairement indisponible.",
    server_error: "Erreur serveur. Réessayez.",
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/auth/request-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Lien de connexion envoyé. Vérifiez votre boîte mail.");
        setEmail("");
      } else {
        setMessage(data.error || "Erreur lors de l'envoi.");
      }
    } catch {
      setMessage("Erreur réseau. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      background: "var(--bg)",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "420px",
        background: "var(--panel)",
        border: "1px solid var(--border)",
        borderRadius: "12px",
        padding: "40px 32px",
      }}>
        <h1 style={{ margin: "0 0 8px", fontSize: "28px", fontWeight: 700, letterSpacing: "-0.5px" }}>
          Administration
        </h1>
        <p style={{ margin: "0 0 32px", color: "var(--muted)", fontSize: "15px" }}>
          Entrez votre e-mail pour recevoir un lien de connexion magique.
        </p>

        {error && (
          <div style={{
            background: "rgba(239, 40, 40, 0.15)",
            border: "1px solid var(--brand)",
            color: "var(--brand)",
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "24px",
            fontSize: "14px",
          }}>
            {errorMessages[error] || "Erreur inconnue."}
          </div>
        )}

        {message && (
          <div style={{
            background: error ? "rgba(239, 40, 40, 0.15)" : "rgba(96, 184, 121, 0.15)",
            border: `1px solid ${error ? "var(--brand)" : "#60b879"}`,
            color: error ? "var(--brand)" : "#60b879",
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "24px",
            fontSize: "14px",
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "20px" }}>
            <label htmlFor="email" style={{
              display: "block",
              marginBottom: "8px",
              fontSize: "13px",
              fontWeight: 600,
              color: "var(--text)",
            }}>Adresse e-mail</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              style={{
                width: "100%",
                padding: "12px 16px",
                fontSize: "15px",
                background: "var(--bg)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                color: "var(--text)",
                outline: "none",
                transition: "border-color 0.2s",
              }}
              placeholder="vous@exemple.com"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              fontSize: "15px",
              fontWeight: 600,
              background: "var(--brand)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              transition: "background-color 0.2s",
            }}
          >
            {loading ? "Envoi en cours…" : "Recevoir le lien"}
          </button>
        </form>

        <p style={{
          margin: "24px 0 0",
          fontSize: "13px",
          color: "var(--muted)",
          textAlign: "center",
        }}>
          Seuls les e-mails autorisés peuvent accéder à l&apos;administration.
        </p>
      </div>
    </main>
  );
}
