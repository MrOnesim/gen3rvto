import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { AdminShell } from "./admin-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("admin_session");

  if (!sessionCookie) {
    redirect("/admin/login");
  }

  const [userIdStr] = sessionCookie.value.split(":");
  const userId = parseInt(userIdStr, 10);

  if (isNaN(userId) || !db) {
    redirect("/admin/login");
  }

  const adminUser = await db.query.adminUsers.findFirst({
    where: eq(adminUsers.id, userId),
  });

  if (!adminUser) {
    redirect("/admin/login");
  }

  return <AdminShell>{children}</AdminShell>;
}
