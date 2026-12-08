"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ExternalLink, FileText, Home, Info, LayoutDashboard, LogOut, Mail, Menu, MessageSquareQuote, Settings, X, House, ListChecks } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { cn } from "@/lib/utils";
import { confirmDiscard } from "./dirty";

const LINKS = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/pages/home", label: "Homepage", Icon: Home },
  { href: "/admin/pages/about", label: "About Page", Icon: Info },
  { href: "/admin/pages/document-concierge", label: "Document Concierge", Icon: FileText },
  { href: "/admin/pages/residential-services", label: "Residential Services", Icon: House },
  { href: "/admin/pages/contact", label: "Contact Page", Icon: Mail },
  { href: "/admin/services", label: "Manage Services", Icon: ListChecks },
  { href: "/admin/testimonials", label: "Testimonials", Icon: MessageSquareQuote },
  { href: "/admin/settings", label: "Website Settings", Icon: Settings },
];

export function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="px-5 py-6">
        <p className="font-logo text-2xl font-semibold text-white">VonWood</p>
        <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-petal uppercase">Admin Portal</p>
        <span className="mt-4 block h-px w-12 bg-gold" aria-hidden="true" />
      </div>
      <ul className="flex-1 space-y-0.5 px-3">
        {LINKS.map(({ href, label, Icon }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={(e) => {
                  if (!confirmDiscard()) e.preventDefault();
                }}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-[0.93rem] transition-colors",
                  active ? "bg-white/12 font-semibold text-white shadow-[inset_3px_0_0_#C5A047]" : "text-white/75 hover:bg-white/8 hover:text-white"
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="space-y-2 border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noopener" className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-[0.93rem] text-white/80 hover:bg-white/8 hover:text-white">
          <ExternalLink className="h-[18px] w-[18px]" aria-hidden="true" /> View Website
        </a>
        <form action={logoutAction} onSubmit={(e) => { if (!confirmDiscard()) e.preventDefault(); }}>
          <button type="submit" className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-[0.93rem] text-white/80 hover:bg-white/8 hover:text-white">
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" /> Logout
          </button>
        </form>
        <p className="truncate px-3 pt-1 text-xs text-white/50" title={email}>{email}</p>
      </div>
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-hunter px-4 lg:hidden">
        <p className="font-logo text-xl font-semibold text-white">VonWood Admin</p>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" aria-expanded={open} className="grid h-11 w-11 place-items-center rounded-lg text-white">
          <Menu className="h-6 w-6" />
        </button>
      </div>
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-hunter lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto bg-hunter">
            <button type="button" onClick={() => setOpen(false)} aria-label="Close admin menu" className="absolute top-4 right-3 grid h-10 w-10 place-items-center rounded-lg text-white">
              <X className="h-5 w-5" />
            </button>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
