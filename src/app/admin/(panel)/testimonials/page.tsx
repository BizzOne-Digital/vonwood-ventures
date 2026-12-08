import { requireAdminPage } from "@/lib/auth";
import { listTestimonialsAction } from "@/actions/testimonials";
import { TestimonialsManager } from "@/components/admin/TestimonialsManager";
import { AdminPageHeader } from "@/components/admin/Skeleton";

export const metadata = { title: "Testimonials" };

export default async function TestimonialsPage({ searchParams }: PageProps<"/admin/testimonials">) {
  await requireAdminPage();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const { items, total, pageSize } = await listTestimonialsAction(page);
  return (
    <>
      <AdminPageHeader title="Testimonials" description="Manage client reviews shown on the homepage." />
      <TestimonialsManager items={items} total={total} page={page} pageSize={pageSize} />
    </>
  );
}
