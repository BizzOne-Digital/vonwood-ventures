import { requireAdminPage } from "@/lib/auth";
import { listServicesAction } from "@/actions/services";
import { ServicesManager } from "@/components/admin/ServicesManager";
import { AdminPageHeader } from "@/components/admin/Skeleton";

export const metadata = { title: "Manage Services" };

export default async function ServicesPage() {
  await requireAdminPage();
  const services = await listServicesAction();
  return (
    <>
      <AdminPageHeader title="Manage Services" description="Add, edit, reorder, hide, or delete services. Changes appear on the service pages and in the appointment form." />
      <ServicesManager services={services} />
    </>
  );
}
