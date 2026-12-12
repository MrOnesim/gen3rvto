import { db } from "@/db";
import { visitors, pageViews, sessions, inquiries, newsletterSubscribers } from "@/db/schema";
import { desc, count, sql, gte, and } from "drizzle-orm";

const DAYS = 30;
const SINCE = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000);

export default async function AdminDashboard() {
  if (!db) {
    return <div className="admin-error">Base de données non configurée.</div>;
  }

  const [
    totalVisitors,
    totalPageViews,
    totalSessions,
    totalInquiries,
    totalSubscribers,
    recentVisitors,
    recentInquiries,
    topPages,
    topCountries,
    deviceBreakdown,
    dailyStats,
  ] = await Promise.all([
    db.select({ count: count() }).from(visitors),
    db.select({ count: count() }).from(pageViews),
    db.select({ count: count() }).from(sessions),
    db.select({ count: count() }).from(inquiries),
    db.select({ count: count() }).from(newsletterSubscribers),
    db.query.visitors.findMany({
      orderBy: desc(visitors.lastSeen),
      limit: 10,
      columns: { id: true, country: true, city: true, firstSeen: true, lastSeen: true, pageViewsCount: true, optedOut: true },
    }),
    db.query.inquiries.findMany({
      orderBy: desc(inquiries.createdAt),
      limit: 5,
      columns: { id: true, type: true, name: true, email: true, createdAt: true, status: true },
    }),
    db.select({
      path: pageViews.path,
      count: count(),
    }).from(pageViews)
      .where(gte(pageViews.viewedAt, SINCE))
      .groupBy(pageViews.path)
      .orderBy(desc(count()))
      .limit(10),
    db.select({
      country: visitors.country,
      count: count(),
    }).from(visitors)
      .where(and(gte(visitors.lastSeen, SINCE), sql`${visitors.country} IS NOT NULL`))
      .groupBy(visitors.country)
      .orderBy(desc(count()))
      .limit(10),
    db.select({
      deviceType: pageViews.deviceType,
      count: count(),
    }).from(pageViews)
      .where(gte(pageViews.viewedAt, SINCE))
      .groupBy(pageViews.deviceType)
      .orderBy(desc(count())),
    db.select({
      day: sql<string>`date(${pageViews.viewedAt})`,
      views: count(),
      visitors: sql<number>`count(DISTINCT ${pageViews.visitorId})`,
    }).from(pageViews)
      .where(gte(pageViews.viewedAt, SINCE))
      .groupBy(sql`date(${pageViews.viewedAt})`)
      .orderBy(sql`date(${pageViews.viewedAt})`),
  ]);

  const formatNumber = (n: number | string) => {
    const num = typeof n === "string" ? parseInt(n, 10) : n;
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "k";
    return num.toString();
  };

  const kpi = (label: string, value: number | string, href?: string) => (
    <a href={href} className="kpi-card">
      <div className="kpi-value">{formatNumber(value)}</div>
      <div className="kpi-label">{label}</div>
    </a>
  );

  return (
    <div style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: "28px", fontWeight: 700 }}>Tableau de bord</h1>
        <p style={{ margin: 0, color: "var(--muted)" }}>Aperçu des {DAYS} derniers jours</p>
      </div>

      <div className="admin-dashboard-grid">
        {kpi("Visiteurs uniques", totalVisitors[0]?.count ?? 0, "/admin/visitors")}
        {kpi("Pages vues", totalPageViews[0]?.count ?? 0, "/admin/analytics")}
        {kpi("Sessions", totalSessions[0]?.count ?? 0)}
        {kpi("Demandes (booking/contact)", totalInquiries[0]?.count ?? 0, "/admin/inquiries")}
        {kpi("Inscrits newsletter", totalSubscribers[0]?.count ?? 0)}
      </div>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Évolution quotidienne ({DAYS} j)</h2>
        </div>
        <div className="chart-container" style={{ padding: "20px" }}>
          {dailyStats.map((d) => {
            const maxViews = Math.max(...dailyStats.map(d => Number(d.views)));
            const height = maxViews > 0 ? (Number(d.views) / maxViews) * 100 : 0;
            return (
              <div key={d.day} className="chart-item">
                <div className="chart-value">{formatNumber(d.views)}</div>
                <div style={{ flex: 1, display: "flex", alignItems: "flex-end", width: "100%" }}>
                  <div className="chart-bar" style={{ height: height + "%" }}></div>
                </div>
                <div className="chart-label">{new Date(d.day + "T00:00:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" })}</div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="two-col">
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Pages les plus vues</h2>
            <a href="/admin/analytics" className="section-link">Voir tout</a>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Page</th><th style={{ textAlign: "right" }}>Vues</th></tr></thead>
              <tbody>
                {topPages.map((p) => (
                  <tr key={p.path}>
                    <td><code style={{ fontSize: "12px" }}>{p.path}</code></td>
                    <td style={{ textAlign: "right", fontWeight: 600 }}>{formatNumber(p.count)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Pays (top 10)</h2>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Pays</th><th style={{ textAlign: "right" }}>Visiteurs</th></tr></thead>
              <tbody>
                {topCountries.map((c) => (
                  <tr key={c.country}>
                    <td>{c.country || "Inconnu"}</td>
                    <td style={{ textAlign: "right", fontWeight: 600 }}>{formatNumber(c.count)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="two-col">
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Derniers visiteurs</h2>
            <a href="/admin/visitors" className="section-link">Voir tous</a>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Pays / Ville</th><th>Pages</th><th>Dernière visite</th><th>Opt-out</th></tr></thead>
              <tbody>
                {recentVisitors.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <strong>{v.country || "—"}</strong>
                      {v.city && <span style={{ color: "var(--muted)", marginLeft: "8px" }}>{v.city}</span>}
                    </td>
                    <td>{v.pageViewsCount}</td>
                    <td>{v.lastSeen ? new Date(v.lastSeen).toLocaleString("fr-FR") : "—"}</td>
                    <td>{v.optedOut ? <span className="badge badge-optout">Opt-out</span> : "Non"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Appareils</h2>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Type</th><th style={{ textAlign: "right" }}>Vues</th></tr></thead>
              <tbody>
                {deviceBreakdown.map((d) => (
                  <tr key={d.deviceType}>
                    <td>
                      <span style={{ textTransform: "capitalize" }}>{d.deviceType}</span>
                    </td>
                    <td style={{ textAlign: "right", fontWeight: 600 }}>{formatNumber(d.count)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Dernières demandes</h2>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Type</th><th>Nom</th><th>E-mail</th><th>Statut</th><th>Date</th></tr></thead>
              <tbody>
                {recentInquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td><span className="badge">{inq.type}</span></td>
                    <td>{inq.name}</td>
                    <td>{inq.email}</td>
                    <td><span className="badge">{inq.status}</span></td>
                    <td>{new Date(inq.createdAt).toLocaleString("fr-FR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
