import { AdminPage } from "@/components/admin/admin-frame";
import { ReviewsTab } from "@/components/admin/sections";

export default function AdminReviewsPage() {
  return (
    <AdminPage active="reviews" title="Reviews">
      <ReviewsTab />
    </AdminPage>
  );
}
