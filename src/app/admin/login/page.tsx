import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminLoginCard } from "@/components/admin/admin-login-card";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const adminBasePath = process.env.ADMIN_BASE_PATH || "/admin";
  const session = await getAdminSession();
  if (session) {
    redirect(adminBasePath);
  }

  const params = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <AdminLoginCard
        adminBasePath={adminBasePath}
        errorMessage={params.error}
      />
    </main>
  );
}
