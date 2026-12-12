import { db } from "@/db";
import { visitors } from "@/db/schema";
import { eq, desc, count, and, like, or, sql } from "drizzle-orm";

const PER_PAGE = 50;

export default async function AdminVisitorsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; country?: string; optedOut?: string }>;
}) {
  const { page = "1", q, country, optedOut } = await searchParams;
  const pageNum = Math.max(1, parseInt(page, 10));
  const offset = (pageNum - 1) * PER_PAGE;

  if (!db) {
    return <div className="admin-error">Base de données non configurée.</div>;
  }

  const whereConditions = [];
  if (q) {
    whereConditions.push(
      or(
        like(visitors.country, "%" + q + "%"),
        like(visitors.city, "%" + q + "%"),
        like(visitors.region, "%" + q + "%"),
      )
    );
  }
  if (country) {
    whereConditions.push(eq(visitors.country, country));
  }
  if (optedOut === "true") {
    whereConditions.push(eq(visitors.optedOut, true));
  } else if (optedOut === "false") {
    whereConditions.push(eq(visitors.optedOut, false));
  }

  const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

  const [visitorsList, totalCount, countries] = await Promise.all([
    db.query.visitors.findMany({
      where: whereClause,
      orderBy: desc(visitors.lastSeen),
      limit: PER_PAGE,
      offset,
      columns: { id: true, country: true, city: true, region: true, timezone: true, firstSeen: true, lastSeen: true, pageViewsCount: true, optedOut: true },
    }),
    db.select({ count: count() }).from(visitors).where(whereClause),
    db.select({ country: visitors.country, count: count() })
      .from(visitors)
      .where(sql`${visitors.country} IS NOT NULL`)
      .groupBy(visitors.country)
      .orderBy(desc(count()))
      .limit(50),
  ]);

  const totalPages = Math.ceil((totalCount[0]?.count ?? 0) / PER_PAGE);

  function buildPageUrl(p: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (country) params.set("country", country);
    if (optedOut) params.set("optedOut", optedOut);
    params.set("page", String(p));
    return "/admin/visitors?" + params.toString();
  }

  return (
    <div className="admin-visitors" style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: "28px", fontWeight: 700 }}>Visiteurs</h1>
        <p style={{ margin: 0, color: "var(--muted)" }}>Liste de tous les visiteurs uniques (IP hash + User-Agent hash)</p>
      </div>

      <div className="controls">
        <form style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
          <input
            type="search"
            name="q"
            placeholder="Rechercher (pays, ville, région)..."
            className="search-input"
            defaultValue={q || ""}
          />
          <select name="country" className="filter-select" defaultValue={country || ""}>
            <option value="">Tous les pays</option>
            {countries.map(function(c) {
              const code = c.country || "??";
              return <option key={code} value={code}>{code} ({c.count})</option>;
            })}
          </select>
          <select name="optedOut" className="filter-select" defaultValue={optedOut || ""}>
            <option value="">Tous</option>
            <option value="true">Opt-out uniquement</option>
            <option value="false">Sans opt-out</option>
          </select>
          <button type="submit" className="range-btn">Filtrer</button>
          <a href="/admin/visitors" className="range-btn">Réinitialiser</a>
        </form>
      </div>

      <section className="section">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Pays / Ville / Région</th>
                <th>Fuseau horaire</th>
                <th>Pages vues</th>
                <th>Première visite</th>
                <th>Dernière visite</th>
                <th>Opt-out</th>
              </tr>
            </thead>
            <tbody>
              {visitorsList.map(function(v) {
                return (
                  <tr key={v.id}>
                    <td style={{ fontFamily: "monospace", fontSize: "12px", color: "var(--muted)" }}>{v.id}</td>
                    <td>
                      <strong>{v.country || "—"}</strong>
                      {v.city && <span style={{ color: "var(--muted)", marginLeft: "8px" }}>{v.city}</span>}
                      {v.region && <span style={{ color: "var(--muted)", marginLeft: "8px" }}>{v.region}</span>}
                    </td>
                    <td>{v.timezone || "—"}</td>
                    <td style={{ fontWeight: 600 }}>{v.pageViewsCount}</td>
                    <td>{v.firstSeen ? new Date(v.firstSeen).toLocaleString("fr-FR") : "—"}</td>
                    <td>{v.lastSeen ? new Date(v.lastSeen).toLocaleString("fr-FR") : "—"}</td>
                    <td>
                      {v.optedOut ? (
                        <span className="badge badge-optout">Opt-out</span>
                      ) : (
                        <span style={{ color: "var(--muted)", fontSize: "13px" }}>Non</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {totalPages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          {Array.from({ length: totalPages }, function(_, i) { return i + 1; }).map(function(p) {
            const active = pageNum === p;
            const className = "page-btn" + (active ? " page-btn-active" : "");
            return (
              <a key={p} href={buildPageUrl(p)} className={className}>
                {p}
              </a>
            );
          })}
        </nav>
      )}
    </div>
  );
}
