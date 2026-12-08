import { Suspense } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { LoadingSkeleton } from "@/components/admin/Skeleton";
import { requireAdminPage } from "@/lib/auth";

async function Guarded({ children }: { children: React.ReactNode }) {
  // Server-side session validation on every admin request (not only proxy/middleware).
  const admin = await requireAdminPage();
  return (
    <>
      <AdminSidebar email={admin.email} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="lg:pl-64">
          <div className="mx-auto max-w-5xl px-4 py-10 md:px-8">
            <LoadingSkeleton />
          </div>
        </div>
      }
    >
      <Guarded>{children}</Guarded>
    </Suspense>
  );
}
