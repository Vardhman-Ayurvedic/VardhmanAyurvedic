import { AdminPage } from "@/components/admin/admin-frame";
import { ContentEditor } from "@/components/admin/content-editor";
import { getSiteContent } from "@/lib/content";

export default function AdminContentPage() {
  return (
    <AdminPage active="content" title="Website content">
      <Content />
    </AdminPage>
  );
}

async function Content() {
  return <ContentEditor initial={await getSiteContent()} />;
}
