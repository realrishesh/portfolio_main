import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminConsole } from "@/components/admin/admin-console";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const adminBasePath = process.env.ADMIN_BASE_PATH || "/admin";
  const session = await getAdminSession();
  if (!session) {
    redirect(`${adminBasePath}/login`);
  }

  return <AdminConsole adminBasePath={adminBasePath} />;
}
