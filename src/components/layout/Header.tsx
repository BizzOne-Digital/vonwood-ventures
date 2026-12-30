"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, Menu, X } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { SocialLinks } from "@/components/shared/SocialIcons";
import { NAV_LINKS } from "./nav";
import { cn } from "@/lib/utils";

type Props = {
  businessName: string;
  logo: string;
  ctaLabel: string;
  ctaHref: string;
  facebook: string;
  instagram: string;
};

export function Header({ businessName, logo, ctaLabel, ctaHref, facebook, instagram }: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the drawer after navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-ivory/95 backdrop-blur-sm transition-shadow duration-300",
        scrolled ? "border-line shadow-[0_6px_24px_-14px_rgba(23,53,40,0.35)]" : "border-line/60"
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-hunter focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className="container-site flex h-[76px] items-center justify-between gap-6 lg:h-[88px]">
        <Logo name={businessName} logo={logo} />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-2">
            {NAV_LINKS.map((l) => {
              const active = isActive(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative block px-3 py-2 text-[0.92rem] font-medium text-hunter transition-colors hover:text-hunter-deep",
                      "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-[2px] after:origin-left after:bg-gold after:transition-transform after:duration-300",
                      active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <SocialLinks facebook={facebook} instagram={instagram} size="sm" />
          <Link href={ctaHref} className="btn btn-primary !min-h-[44px] !px-4 text-[0.9rem]">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            {ctaLabel}
          </Link>
        </div>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-lg border border-line text-hunter lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              className="fixed inset-0 top-[76px] z-40 bg-hunter-deep/40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              key="drawer"
              id="mobile-nav"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              className="fixed inset-x-0 top-[76px] z-50 max-h-[calc(100dvh-76px)] overflow-y-auto border-b border-line bg-ivory px-5 pb-8 pt-4 shadow-xl lg:hidden"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <nav aria-label="Mobile">
                <ul className="divide-y divide-line">
                  {NAV_LINKS.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive(l.href) ? "page" : undefined}
                        className={cn(
                          "flex min-h-[52px] items-center justify-between font-serif text-xl text-hunter",
                          isActive(l.href) && "text-gold-deep"
                        )}
                      >
                        {l.label}
                        {isActive(l.href) && <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <Link href={ctaHref} onClick={() => setOpen(false)} className="btn btn-primary mt-6 w-full">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                {ctaLabel}
              </Link>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-sm text-muted">Follow us</span>
                <SocialLinks facebook={facebook} instagram={instagram} labeled />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
