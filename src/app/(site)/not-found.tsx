import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section-pad">
      <div className="container-site max-w-xl text-center">
        <p className="eyebrow">Page not found</p>
        <h1 className="h-section mt-3">We couldn&apos;t find that page</h1>
        <p className="mt-4 text-muted">The page may have moved. Use the links below to continue.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">Back to Home</Link>
          <Link href="/contact#appointment" className="btn btn-outline">Request an Appointment</Link>
        </div>
      </div>
    </section>
  );
}
