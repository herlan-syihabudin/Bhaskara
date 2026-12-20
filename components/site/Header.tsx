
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
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Homepage dan About menggunakan transparent header
  const isHeroPage = pathname === "/" || pathname === "/about";
  const isHeroTop = isHeroPage && !scrolled;
  const lightHeader = !isHeroTop;

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  // SCROLL DETECTION
  useEffect(() => {
    let frame = 0;

    const updateScroll = () => {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 60);
        frame = 0;
      });
    };

    updateScroll();

    window.addEventListener("scroll", updateScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", updateScroll);

      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [pathname]);

  // CLOSE MENU AND SYNC SCROLL WHEN ROUTE CHANGES
  useEffect(() => {
    setOpen(false);
    setScrolled(window.scrollY > 60);
  }, [pathname]);

  // ESCAPE KEY
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // HEADER APPEARANCE
  const headerStyle = isHeroTop
    ? "border-transparent bg-slate-950/10 text-white backdrop-blur-[2px]"
    : "border-slate-200/80 bg-white/95 text-slate-900 shadow-[0_4px_20px_rgba(15,23,42,0.05)] backdrop-blur-xl";

  // NAVIGATION STYLE
  const navLink = (href: string) => {
    const active = isActive(href);

    return `group relative inline-flex min-h-[42px] items-center rounded-md px-3 text-[13px] font-medium tracking-[0.025em] transition-all duration-300 ${
      lightHeader
        ? active
          ? "bg-emerald-50 text-emerald-700"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
        : active
          ? "bg-white/10 text-emerald-300"
          : "text-white/85 hover:bg-white/10 hover:text-white"
    }`;
  };

  // CONTACT BUTTON
  const contactStyle =
    "inline-flex min-h-[44px] items-center justify-center gap-3 rounded-md bg-emerald-600 px-5 text-[13px] font-semibold tracking-wide text-white shadow-sm transition-all duration-300 hover:bg-emerald-500 hover:shadow-md active:scale-[0.98]";

  return (
    <header
      className={`${
        isHeroPage ? "fixed inset-x-0 top-0" : "sticky top-0"
      } z-[100] w-full border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-in-out motion-reduce:transition-none ${headerStyle}`}
    >
      {/* MAIN HEADER */}
      <div
        className={`container-bbm flex items-center justify-between gap-5 transition-[min-height] duration-300 ${
          isHeroPage && scrolled
            ? "min-h-[72px]"
            : "min-h-[84px]"
        }`}
      >
        {/* BRAND */}
        <Link
          href="/"
          aria-label="PT Bhaskara Buana Mulya - Home"
          className="group flex min-w-0 shrink-0 items-center gap-3"
        >
          <Image
            src="/logo-bbm.png"
            alt="Logo PT Bhaskara Buana Mulya"
            width={133}
            height={40}
            priority
            className="h-10 w-auto shrink-0 object-contain transition-transform duration-300 group-hover:scale-[1.02] sm:h-11"
          />

          <span
            className={`flex min-w-0 flex-col transition-colors duration-300 ${
              lightHeader ? "text-slate-900" : "text-white"
            }`}
          >
            <span className="whitespace-nowrap text-[12px] font-bold leading-tight tracking-tight sm:text-sm lg:text-[15px]">
              PT Bhaskara Buana Mulya
            </span>

            <span className="mt-1 whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.13em] opacity-70 sm:text-[10px] sm:tracking-[0.16em]">
              General Contractor & Engineering
            </span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex lg:gap-2"
        >
          {links.map(({ href, label }) => {
            const active = isActive(href);

            return (
              <Link
                key={href}
                href={href}
                className={navLink(href)}
                aria-current={active ? "page" : undefined}
              >
                {label}

                <span
                  aria-hidden="true"
                  className={`absolute bottom-[5px] left-3 right-3 h-[2px] origin-left rounded-full bg-emerald-500 transition-transform duration-300 ${
                    active
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}

          <Link
            href="/contact"
            aria-current={
              isActive("/contact") ? "page" : undefined
            }
            className={`${contactStyle} ml-2`}
          >
            Contact
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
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
          className={`relative z-[110] inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md transition-all duration-300 md:hidden ${
            lightHeader
              ? "text-slate-800 hover:bg-slate-100"
              : "bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
          }`}
        >
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.7}
            aria-hidden="true"
          >
            {open ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      <nav
        id="mobile-nav"
        aria-label="Mobile navigation"
        aria-hidden={!open}
        className={`absolute inset-x-0 top-full z-[105] border-t px-4 pb-5 pt-3 shadow-xl backdrop-blur-xl transition-all duration-300 motion-reduce:transition-none md:hidden ${
          lightHeader
            ? "border-slate-200 bg-white"
            : "border-white/10 bg-[#101C2B]/[0.98]"
        } ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <ul className="container-bbm flex flex-col gap-1">
          {links.map(({ href, label }) => {
            const active = isActive(href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`relative block rounded-md px-3 py-3 text-[14px] transition-all duration-200 ${
                    lightHeader
                      ? active
                        ? "bg-emerald-50 font-semibold text-emerald-800"
                        : "text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                      : active
                        ? "bg-white/10 font-semibold text-emerald-300"
                        : "text-white/85 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}

          <li className="pt-3">
            <Link
              href="/contact"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              aria-current={
                isActive("/contact") ? "page" : undefined
              }
              className={`${contactStyle} w-full`}
            >
              Contact Us
              <span aria-hidden="true">→</span>
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
