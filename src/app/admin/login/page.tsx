import { LoginForm } from "@/components/admin/LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-12">
      <div aria-hidden="true" className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-petal-light blur-3xl" />
      <div aria-hidden="true" className="absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-hunter/10 blur-3xl" />
      <div className="relative w-full max-w-md rounded-2xl border border-line bg-warm p-8 shadow-[var(--shadow-lift)]">
        <span aria-hidden="true" className="absolute inset-x-10 top-0 h-[3px] rounded-b bg-gold" />
        <p className="eyebrow">VonWood Ventures LLC</p>
        <h1 className="mt-2 text-3xl">Admin Portal</h1>
        <p className="mt-2 text-sm text-muted">Sign in to manage your website content.</p>
        <LoginForm />
      </div>
    </main>
  );
}
