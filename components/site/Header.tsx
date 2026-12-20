"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/about", label: "About" },
  { href: "/industries", label: "Industries" },
  { href: "/capabilities", label: "Capabilities" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/insights", label: "Insights" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const isHeroPage = pathname === "/" || pathname === "/about";
  const isHeroTop = isHeroPage && !scrolled;
  const lightHeader = !isHeroTop || open;

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  // SCROLL & READING PROGRESS BEHAVIOR
  useEffect(() => {
    let frame = 0;

    const updateScroll = () => {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;

        setScrolled(scrollY > 40);
        setProgress(docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0);
        frame = 0;
      });
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // LOCK BODY SCROLL WHEN MOBILE MENU OPEN
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // CLOSE MENU ON ROUTE CHANGE
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // CLOSE MENU WITH ESCAPE
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <>
      <header
        className={`${
          isHeroPage ? "fixed inset-x-0 top-0" : "sticky top-0"
        } z-[100] w-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          lightHeader
            ? "border-b border-slate-900/[0.08] bg-white/85 text-slate-900 shadow-[0_8px_30px_rgba(16,28,43,0.04)] backdrop-blur-2xl"
            : "border-b border-white/[0.08] bg-gradient-to-b from-[#101C2B]/70 via-[#101C2B]/30 to-transparent text-white"
        }`}
      >
        {/* TOP PRECISION PROGRESS BAR */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-emerald-500 transition-opacity duration-300 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
          style={{ transform: `scaleX(${progress})` }}
        />

        <div
          className={`container-bbm flex items-center justify-between gap-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            scrolled ? "min-h-[70px]" : "min-h-[86px]"
          }`}
        >
          {/* BRAND */}
          <Link
            href="/"
            aria-label="PT Bhaskara Buana Mulya - Home"
            className="group flex shrink-0 items-center gap-3.5"
          >
            <div className="relative flex items-center justify-center transition-transform duration-500 group-hover:scale-[1.03]">
              <Image
                src="/logo-bbm.png"
                alt="Logo PT Bhaskara Buana Mulya"
                width={133}
                height={40}
                priority
                className="h-9 w-auto object-contain sm:h-10"
              />
            </div>

            <span
              className={`h-7 w-px transition-colors duration-500 ${
                lightHeader ? "bg-slate-900/15" : "bg-white/25"
              }`}
              aria-hidden="true"
            />

            <span className="flex flex-col">
              <span
                className={`text-[13px] font-semibold leading-none tracking-[-0.01em] transition-colors duration-500 sm:text-sm ${
                  lightHeader ? "text-slate-950" : "text-white"
                }`}
              >
                PT Bhaskara Buana Mulya
              </span>
              <span
                className={`mt-1.5 text-[9px] font-medium uppercase leading-none tracking-[0.2em] transition-colors duration-500 sm:text-[10px] ${
                  lightHeader ? "text-slate-500" : "text-white/65"
                }`}
              >
                General Contractor &amp; Engineering
              </span>
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-6 md:flex lg:gap-8"
          >
            <div className="group/nav flex items-center gap-6 lg:gap-8">
              {links.map(({ href, label }) => {
                const active = isActive(href);

                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`group relative inline-flex min-h-[44px] items-center text-[12px] font-medium uppercase tracking-[0.12em] transition-all duration-300 group-hover/nav:opacity-45 hover:!opacity-100 ${
                      lightHeader
                        ? active
                          ? "text-emerald-700 !opacity-100"
                          : "text-slate-700 hover:text-slate-950"
                        : active
                          ? "text-emerald-400 !opacity-100"
                          : "text-white/90 hover:text-white"
                    }`}
                  >
                    {label}

                    <span
                      aria-hidden="true"
                      className={`absolute bottom-2.5 left-0 h-[1.5px] w-full origin-center bg-emerald-500 transition-transform duration-300 ease-out ${
                        active
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                );
              })}
            </div>

            {/* ARCHITECTURAL SWEEP CTA BUTTON */}
            <Link
              href="/contact"
              aria-current={isActive("/contact") ? "page" : undefined}
              className={`group relative inline-flex min-h-[44px] items-center justify-center gap-3 overflow-hidden px-6 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-500 ${
                lightHeader
                  ? "border border-slate-950 bg-slate-950 text-white hover:border-emerald-600"
                  : "border border-white/40 bg-white/[0.06] text-white backdrop-blur-md hover:border-emerald-400"
              }`}
            >
              {/* Emerald hover sweep layer */}
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-emerald-600 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0"
              />

              <span className="relative z-10">Contact</span>
              <span
                aria-hidden="true"
                className="relative z-10 text-sm transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </nav>

          {/* MOBILE MENU BUTTON */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            className={`relative z-[110] inline-flex h-11 w-11 shrink-0 items-center justify-center border transition-all duration-300 md:hidden ${
              lightHeader
                ? "border-slate-900/10 bg-white text-slate-900 hover:bg-slate-50"
                : "border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
            }`}
          >
            <div className="flex h-4 w-5 flex-col justify-between">
              <span
                className={`block h-[1.5px] w-full origin-center bg-current transition-all duration-300 ${
                  open ? "translate-y-[7px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[1.5px] w-full bg-current transition-all duration-300 ${
                  open ? "opacity-0" : ""
                }`}
              />
              <span
                className={`block h-[1.5px] w-full origin-center bg-current transition-all duration-300 ${
                  open ? "-translate-y-[7px] -rotate-45" : ""
                }`}
              />
            </div>
          </button>
        </div>
      </header>

      {/* FULL-SCREEN MOBILE DRAWER */}
      <nav
        id="mobile-nav"
        aria-label="Mobile navigation"
        aria-hidden={!open}
        className={`fixed inset-0 z-[95] flex flex-col justify-between bg-[#101C2B] px-6 pb-10 pt-28 text-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible pointer-events-none -translate-y-4 opacity-0"
        }`}
      >
        <ul className="flex flex-col divide-y divide-white/10 border-y border-white/10">
          {links.map(({ href, label }, index) => {
            const active = isActive(href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className="group flex items-center justify-between py-5"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="text-[11px] font-medium tabular-nums text-emerald-400">
                      0{index + 1}
                    </span>
                    <span
                      className={`text-2xl font-medium tracking-tight transition-colors ${
                        active
                          ? "text-emerald-400"
                          : "text-white group-hover:text-emerald-400"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="text-lg text-white/30 transition-all group-hover:translate-x-1 group-hover:text-emerald-400"
                  >
                    ↗
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="pt-8">
          <Link
            href="/contact"
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className="flex min-h-[54px] w-full items-center justify-center gap-3 bg-emerald-600 px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-emerald-500"
          >
            Konsultasikan Proyek
            <span aria-hidden="true">→</span>
          </Link>

          <p className="mt-6 text-center text-[10px] uppercase tracking-[0.2em] text-white/45">
            PT Bhaskara Buana Mulya · Bekasi, Indonesia
          </p>
        </div>
      </nav>
    </>
  );
}
