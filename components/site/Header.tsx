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
  const [heroDark, setHeroDark] = useState(false);

  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // HEADER THEME
  const isHeroTop = heroDark && !scrolled;
  const lightHeader = !isHeroTop;

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  // SCROLL BEHAVIOR
  useEffect(() => {
    let frame = 0;

    const handleScroll = () => {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 60);
        frame = 0;
      });
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);

      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  // CLOSE MENU & RESET SCROLL WHEN ROUTE CHANGES
  useEffect(() => {
    setOpen(false);

    const frame = window.requestAnimationFrame(() => {
      setScrolled(window.scrollY > 60);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  // AUTOMATIC HERO THEME DETECTION
  useEffect(() => {
    const main = document.querySelector("main");

    if (!main) {
      setHeroDark(false);
      return;
    }

    const updateHeroTheme = () => {
      const hero = main.querySelector<HTMLElement>(
        "[data-hero-theme]"
      );

      setHeroDark(hero?.dataset.heroTheme === "dark");
    };

    updateHeroTheme();

    const observer = new MutationObserver(updateHeroTheme);

    observer.observe(main, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-hero-theme"],
    });

    return () => observer.disconnect();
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

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // HEADER COLORS
  const headerStyle = isHeroTop
    ? "border-transparent bg-transparent text-white"
    : "border-gray-200/80 bg-white/95 text-slate-900 shadow-sm backdrop-blur-xl";

  const contactStyle =
    "bg-emerald-600 text-white hover:bg-emerald-500";

  // DESKTOP NAVIGATION STYLE
  const navLink = (href: string) => {
    const active = isActive(href);

    return `group relative inline-flex min-h-[44px] items-center text-[13px] font-medium tracking-[0.025em] transition-colors duration-300 ${
      lightHeader
        ? active
          ? "text-emerald-700"
          : "text-slate-600 hover:text-emerald-700"
        : active
          ? "text-emerald-400"
          : "text-white/85 hover:text-emerald-400"
    }`;
  };

  return (
    <header
      className={`${
        heroDark ? "fixed inset-x-0 top-0" : "sticky top-0"
      } z-[100] w-full border-b transition-all duration-300 ease-in-out motion-reduce:transition-none ${headerStyle}`}
    >
      <div
        className={`container-bbm flex items-center justify-between gap-5 transition-all duration-300 ${
          scrolled ? "min-h-[72px]" : "min-h-[84px]"
        }`}
      >
        {/* BRAND */}
        <Link
          href="/"
          aria-label="PT Bhaskara Buana Mulya - Home"
          className="flex shrink-0 items-center gap-3"
        >
          <Image
            src="/logo-bbm.png"
            alt="Logo PT Bhaskara Buana Mulya"
            width={133}
            height={40}
            priority
            className="h-10 w-auto object-contain sm:h-11"
          />

          <span
            className={`flex flex-col transition-colors duration-300 ${
              lightHeader ? "text-slate-900" : "text-white"
            }`}
          >
            <span className="text-[13px] font-bold leading-tight tracking-tight sm:text-sm lg:text-[15px]">
              PT Bhaskara Buana Mulya
            </span>

            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] opacity-70 sm:text-[11px]">
              General Contractor & Engineering
            </span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-5 md:flex lg:gap-7"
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
                  className={`absolute bottom-1 left-0 h-[2px] bg-emerald-500 transition-all duration-300 ${
                    active
                      ? "w-full"
                      : "w-0 group-hover:w-full"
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
            className={`group inline-flex min-h-[46px] items-center justify-center gap-3 px-5 text-[13px] font-semibold tracking-wide transition-all duration-300 ${contactStyle}`}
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
          aria-label={
            open ? "Close navigation menu" : "Open navigation menu"
          }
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
            ? "border-gray-200 bg-white"
            : "border-white/20 bg-[#101C2B]"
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
                  className={`relative block rounded-md px-3 py-3 text-[15px] transition-colors duration-200 ${
                    lightHeader
                      ? active
                        ? "bg-emerald-50 font-semibold text-emerald-800"
                        : "text-slate-700 hover:bg-slate-50"
                      : active
                        ? "bg-white/10 font-semibold text-emerald-400"
                        : "text-white/85 hover:bg-white/5"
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
              className={`inline-flex min-h-[48px] w-full items-center justify-center gap-3 px-5 text-sm font-semibold tracking-wide transition-colors duration-300 ${contactStyle}`}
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
