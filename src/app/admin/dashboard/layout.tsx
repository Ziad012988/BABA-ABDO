import type { ReactNode } from "react";
import type { Metadata } from "next";
import AdminShell from "../../../components/admin-shell";
import { requireAdmin } from "../../../lib/auth/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false, noarchive: true } };

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { admin } = await requireAdmin();
  return <AdminShell admin={{ display_name: admin.display_name, email: admin.email }}>{children}</AdminShell>;
}
