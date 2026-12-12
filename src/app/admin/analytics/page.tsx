import { db } from "@/db";
import { pageViews, visitors, sessions } from "@/db/schema";
import { eq, desc, count, sql, gte, and } from "drizzle-orm";

const RANGES = [
  { label: "7 jours", days: 7 },
  { label: "30 jours", days: 30 },
  { label: "90 jours", days: 90 },
  { label: "1 an", days: 365 },
] as const;

type RangeKey = typeof RANGES[number]["label"];

function getRangeStart(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: RangeKey }>;
}) {
  const { range = "30 jours" } = await searchParams;
  const selectedRange = RANGES.find(r => r.label === range) || RANGES[1];
  const since = getRangeStart(selectedRange.days);

  if (!db) {
    return <div className="admin-error">Base de données non configurée.</div>;
  }

  const [
    totalViews,
    totalVisitors,
    totalSessions,
    bounceRate,
    avgSessionDuration,
    dailyStats,
    hourlyStats,
    topReferrers,
    topUTMSources,
    browserStats,
    osStats,
    topPages,
  ] = await Promise.all([
    db.select({ count: count() }).from(pageViews).where(gte(pageViews.viewedAt, since)),
    db.select({ count: count() }).from(visitors).where(gte(visitors.lastSeen, since)),
    db.select({ count: count() }).from(sessions).where(gte(sessions.startedAt, since)),
    db.select({ count: count() }).from(sessions).where(and(gte(sessions.startedAt, since), eq(sessions.bounced, true))),
    db.select({ avg: sql<number>`avg(${sessions.durationMs})` }).from(sessions).where(and(gte(sessions.startedAt, since), sql`${sessions.durationMs} IS NOT NULL`)),
    db.select({
      day: sql<string>`date(${pageViews.viewedAt})`,
      views: count(),
      visitors: sql<number>`count(DISTINCT ${pageViews.visitorId})`,
      sessions: sql<number>`count(DISTINCT ${pageViews.sessionId})`,
    }).from(pageViews).where(gte(pageViews.viewedAt, since)).groupBy(sql`date(${pageViews.viewedAt})`).orderBy(sql`date(${pageViews.viewedAt})`),
    db.select({
      hour: sql<number>`extract(hour from ${pageViews.viewedAt})`,
      views: count(),
    }).from(pageViews).where(gte(pageViews.viewedAt, since)).groupBy(sql`extract(hour from ${pageViews.viewedAt})`).orderBy(sql`extract(hour from ${pageViews.viewedAt})`),
    db.select({
      referrer: pageViews.referrer,
      count: count(),
    }).from(pageViews).where(and(gte(pageViews.viewedAt, since), sql`${pageViews.referrer} IS NOT NULL`)).groupBy(pageViews.referrer).orderBy(desc(count())).limit(10),
    db.select({
      source: pageViews.utmSource,
      medium: pageViews.utmMedium,
      campaign: pageViews.utmCampaign,
      count: count(),
    }).from(pageViews).where(and(gte(pageViews.viewedAt, since), sql`${pageViews.utmSource} IS NOT NULL`)).groupBy(pageViews.utmSource, pageViews.utmMedium, pageViews.utmCampaign).orderBy(desc(count())).limit(10),
    db.select({
      browser: pageViews.browser,
      count: count(),
    }).from(pageViews).where(gte(pageViews.viewedAt, since)).groupBy(pageViews.browser).orderBy(desc(count())).limit(8),
    db.select({
      os: pageViews.os,
      count: count(),
    }).from(pageViews).where(gte(pageViews.viewedAt, since)).groupBy(pageViews.os).orderBy(desc(count())).limit(8),
    db.select({
      path: pageViews.path,
      views: count(),
      visitors: sql<number>`count(DISTINCT ${pageViews.visitorId})`,
    }).from(pageViews).where(gte(pageViews.viewedAt, since)).groupBy(pageViews.path).orderBy(desc(count())).limit(20),
  ]);

  const bounceRatePct = totalSessions[0]?.count ? ((bounceRate[0]?.count ?? 0) / totalSessions[0].count * 100).toFixed(1) : "0";
  const avgDuration = avgSessionDuration[0]?.avg ? Math.round(Number(avgSessionDuration[0].avg) / 1000) : 0;

  const formatNumber = (n: number | string | null | undefined) => {
    const num = typeof n === "string" ? parseInt(n, 10) : (n ?? 0);
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "k";
    return num.toString();
  };

  const formatDuration = (ms: number) => {
    const m = Math.floor(ms / 60);
    const s = ms % 60;
    return m + "m " + s + "s";
  };

  const formatDurationDisplay = (ms: number) => {
    const m = Math.floor(ms / 60);
    const s = ms % 60;
    return m + "m " + s + "s";
  };

  return (
    <div className="admin-analytics" style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: "28px", fontWeight: 700 }}>Analytics Trafic</h1>
        <p style={{ margin: 0, color: "var(--muted)" }}>Période : {selectedRange.label}</p>
      </div>

      <div className="controls">
        {RANGES.map(function(r) {
          const active = range === r.label;
          const className = "range-btn" + (active ? " active" : "");
          return (
            <a
              key={r.label}
              href={"/admin/analytics?range=" + encodeURIComponent(r.label)}
              className={className}
            >
              {r.label}
            </a>
          );
        })}
      </div>

      <div className="kpi-grid">
        <div className="kpi-card"><div className="kpi-value">{formatNumber(totalViews[0]?.count ?? 0)}</div><div className="kpi-label">Pages vues</div></div>
        <div className="kpi-card"><div className="kpi-value">{formatNumber(totalVisitors[0]?.count ?? 0)}</div><div className="kpi-label">Visiteurs uniques</div></div>
        <div className="kpi-card"><div className="kpi-value">{formatNumber(totalSessions[0]?.count ?? 0)}</div><div className="kpi-label">Sessions</div></div>
        <div className="kpi-card"><div className="kpi-value">{bounceRatePct + "%"}</div><div className="kpi-label">Taux de rebond</div></div>
        <div className="kpi-card"><div className="kpi-value">{formatDurationDisplay(avgDuration)}</div><div className="kpi-label">Durée moyenne</div></div>
      </div>

      <div className="two-col">
        <section className="section">
          <div className="section-header"><h2 className="section-title">Évolution quotidienne</h2></div>
          <div className="chart-container">
            {dailyStats.map(function(d, i) {
              const maxViews = Math.max.apply(null, dailyStats.map(function(d) { return Number(d.views); }));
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

        <section className="section">
          <div className="section-header"><h2 className="section-title">Répartition horaire</h2></div>
          <div className="chart-container">
            {Array.from({ length: 24 }, function(_, h) {
              const found = hourlyStats.find(function(s) { return Number(s.hour) === h; });
              const views = found ? Number(found.views) : 0;
              const maxViews = Math.max.apply(null, hourlyStats.map(function(s) { return Number(s.views); }));
              const safeMax = maxViews === 0 ? 1 : maxViews;
              const height = (views / safeMax) * 100;
              return (
                <div key={h} className="chart-item">
                  <div className="chart-value">{formatNumber(views)}</div>
                  <div style={{ flex: 1, display: "flex", alignItems: "flex-end", width: "100%" }}>
                    <div className="chart-bar" style={{ height: height + "%" }}></div>
                  </div>
                  <div className="chart-label">{h}h</div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="two-col">
        <section className="section">
          <div className="section-header"><h2 className="section-title">Top pages</h2></div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Page</th><th style={{ textAlign: "right" }}>Vues</th><th style={{ textAlign: "right" }}>Visiteurs</th></tr></thead>
              <tbody>
                {topPages.map(function(p) {
                  return (
                    <tr key={p.path}>
                      <td><code style={{ fontSize: "12px" }}>{p.path}</code></td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>{formatNumber(p.views)}</td>
                      <td style={{ textAlign: "right" }}>{formatNumber(p.visitors)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <div className="section-header"><h2 className="section-title">Référents (top 10)</h2></div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Référent</th><th style={{ textAlign: "right" }}>Vues</th></tr></thead>
              <tbody>
                {topReferrers.map(function(r) {
                  return (
                    <tr key={r.referrer}>
                      <td><code style={{ fontSize: "12px" }}>{r.referrer}</code></td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>{formatNumber(r.count)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="two-col">
        <section className="section">
          <div className="section-header"><h2 className="section-title">Sources UTM</h2></div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Source</th><th>Moyen</th><th>Campagne</th><th style={{ textAlign: "right" }}>Vues</th></tr></thead>
              <tbody>
                {topUTMSources.map(function(u) {
                  return (
                    <tr key={u.source}>
                      <td>{u.source}</td>
                      <td>{u.medium || "—"}</td>
                      <td>{u.campaign || "—"}</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>{formatNumber(u.count)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <div className="section-header"><h2 className="section-title">Navigateurs</h2></div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Navigateur</th><th style={{ textAlign: "right" }}>Vues</th></tr></thead>
              <tbody>
                {browserStats.map(function(b) {
                  return (
                    <tr key={b.browser}>
                      <td>{b.browser}</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>{formatNumber(b.count)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="section">
        <div className="section-header"><h2 className="section-title">Systèmes d&apos;exploitation</h2></div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>OS</th><th style={{ textAlign: "right" }}>Vues</th></tr></thead>
            <tbody>
              {osStats.map(function(o) {
                return (
                  <tr key={o.os}>
                    <td>{o.os}</td>
                    <td style={{ textAlign: "right", fontWeight: 600 }}>{formatNumber(o.count)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
