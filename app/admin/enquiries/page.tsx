import { AdminPage } from "@/components/admin/admin-frame";
import { EnquiriesTab } from "@/components/admin/sections";

export default function AdminEnquiriesPage() {
  return (
    <AdminPage active="enquiries" title="Enquiries">
      <EnquiriesTab />
    </AdminPage>
  );
}
