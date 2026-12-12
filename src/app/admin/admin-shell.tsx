"use client";

import Link from "next/link";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style jsx global>{`
        .admin-shell {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .admin-header {
          border-bottom: 1px solid var(--border);
          padding: 12px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--panel);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .admin-logo {
          font-weight: 800;
          font-size: 18px;
          letter-spacing: -0.5px;
          color: var(--text);
          text-decoration: none;
        }
        .admin-nav {
          display: flex;
          gap: 24px;
          align-items: center;
        }
        .admin-nav a {
          color: var(--text);
          opacity: 0.8;
          text-decoration: none;
          font-size: 14px;
        }
        .admin-nav a:hover {
          opacity: 1;
          color: var(--brand);
        }
        .admin-logout {
          background: none;
          border: 1px solid var(--border);
          color: var(--text);
          padding: 6px 12px;
          border-radius: 4px;
          font-size: 13px;
          cursor: pointer;
        }
        .admin-main {
          flex: 1;
          padding: 24px;
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
        }
      `}</style>

      <div className="admin-shell">
        <header className="admin-header">
          <Link href="/admin" className="admin-logo">GEN3RVTO Admin</Link>
          <nav className="admin-nav">
            <Link href="/admin">Tableau de bord</Link>
            <Link href="/admin/analytics">Trafic</Link>
            <Link href="/admin/visitors">Visiteurs</Link>
            <Link href="/admin/inquiries">Demandes</Link>
            <form action="/api/admin/auth/logout" method="POST" style={{ margin: 0 }}>
              <button type="submit" style={{
                background: "none",
                border: "1px solid var(--border)",
                color: "var(--text)",
                padding: "6px 12px",
                borderRadius: "4px",
                fontSize: "13px",
              }}>Déconnexion</button>
            </form>
          </nav>
        </header>
        <main className="admin-main">
          {children}
        </main>
      </div>
    </>
  );
}
