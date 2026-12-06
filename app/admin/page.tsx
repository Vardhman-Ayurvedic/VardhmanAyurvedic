import { AdminPage } from "@/components/admin/admin-frame";
import { OrdersTab } from "@/components/admin/sections";

export default function AdminOrdersPage() {
  return (
    <AdminPage active="orders" title="Orders">
      <OrdersTab />
    </AdminPage>
  );
}
