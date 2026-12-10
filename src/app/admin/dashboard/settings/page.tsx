import { AdminSettings } from "../../../../components/admin-settings";
import { requireAdmin } from "../../../../lib/auth/admin";

export default async function AdminSettingsPage() {
  const { admin } = await requireAdmin();
  return <AdminSettings admin={{ display_name: admin.display_name, email: admin.email }} />;
}
