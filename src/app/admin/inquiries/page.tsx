import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { eq, desc, count, and } from "drizzle-orm";

const PER_PAGE = 50;

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; type?: string }>;
}) {
  const { page = "1", status, type } = await searchParams;
  const pageNum = Math.max(1, parseInt(page, 10));
  const offset = (pageNum - 1) * PER_PAGE;

  if (!db) {
    return <div className="admin-error">Base de données non configurée.</div>;
  }

  const whereConditions = [];
  if (status) whereConditions.push(eq(inquiries.status, status));
  if (type) whereConditions.push(eq(inquiries.type, type));
  const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

  const [rows, totalCount] = await Promise.all([
    db.query.inquiries.findMany({
      where: whereClause,
      orderBy: desc(inquiries.createdAt),
      limit: PER_PAGE,
      offset,
      columns: { id: true, type: true, name: true, email: true, organization: true, eventDate: true, city: true, message: true, status: true, createdAt: true },
    }),
    db.select({ count: count() }).from(inquiries).where(whereClause),
  ]);

  return (
    <div className="admin-inquiries" style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: "28px", fontWeight: 700 }}>Demandes (Booking / Contact)</h1>
        <p style={{ margin: 0, color: "var(--muted)" }}>Toutes les demandes reçues via les formulaires</p>
      </div>

      <section className="section">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Nom</th>
                <th>E-mail</th>
                <th>Organisation</th>
                <th>Date événement</th>
                <th>Ville</th>
                <th>Message</th>
                <th>Statut</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(function(inq) {
                return (
                  <tr key={inq.id}>
                    <td><span className="badge">{inq.type}</span></td>
                    <td>{inq.name}</td>
                    <td>{inq.email}</td>
                    <td>{inq.organization || "—"}</td>
                    <td>{inq.eventDate || "—"}</td>
                    <td>{inq.city || "—"}</td>
                    <td style={{ maxWidth: "300px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{inq.message}</td>
                    <td><span className="badge">{inq.status}</span></td>
                    <td>{new Date(inq.createdAt).toLocaleString("fr-FR")}</td>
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
