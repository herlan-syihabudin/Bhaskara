
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === "/";
  const lightHeader = !isHome || scrolled;

  // SCROLL
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 80);
          ticking = false;
        });
        ticking = true;
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // CLOSE MENU WHEN ROUTE CHANGES
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // NAV LINKS
  const links = [
    { href: "/about", label: "About" },
    { href: "/industries", label: "Industries" },
    { href: "/capabilities", label: "Capabilities" },
    { href: "/services", label: "Services" },
    { href: "/projects", label: "Projects" },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const navLink = (href: string) => {
    const active = isActive(href);

    return `relative text-sm tracking-wide transition-colors duration-300 ${
      lightHeader
        ? active
          ? "font-semibold text-emerald-700"
          : "text-gray-600 hover:text-emerald-700"
        : active
          ? "font-semibold text-emerald-400"
          : "text-white/85 hover:text-emerald-400"
    }`;
  };

  const contactStyle = lightHeader
    ? "bg-slate-900 text-white hover:bg-emerald-700"
    : "bg-emerald-600 text-white hover:bg-emerald-500";

  return (
    <header
      className={`z-50 w-full border-b transition-all duration-300 ease-in-out ${
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0"
      } ${
        lightHeader
          ? "border-gray-200 bg-white/95 text-gray-900 shadow-sm backdrop-blur-xl"
          : "border-white/15 bg-transparent text-white"
      }`}
    >
      <div
        className={`container-bbm flex items-center justify-between gap-5 transition-all duration-300 ${
          isHome && scrolled ? "min-h-[68px]" : "min-h-[84px]"
        }`}
      >
        {/* LOGO */}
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
            className="h-10 w-auto object-contain"
          />

          <span
            className={`max-w-[155px] text-sm font-bold leading-tight tracking-tight transition-colors duration-300 sm:max-w-none sm:text-base ${
              lightHeader ? "text-gray-900" : "text-white"
            }`}
          >
            PT Bhaskara Buana Mulya
          </span>
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden items-center gap-6 md:flex lg:gap-8">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={navLink(href)}
              aria-current={isActive(href) ? "page" : undefined}
            >
              {label}

              {isActive(href) && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 left-0 h-0.5 w-full bg-emerald-500"
                />
              )}
            </Link>
          ))}

          <Link
            href="/contact"
            className={`inline-flex min-h-[44px] items-center justify-center px-6 py-3 text-sm font-semibold tracking-wide transition-all duration-300 ${contactStyle}`}
          >
            Contact <span className="ml-2" aria-hidden="true">→</span>
          </Link>
        </nav>

        {/* MOBILE BUTTON */}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          className={`relative z-[70] inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md transition-colors duration-300 md:hidden ${
            lightHeader
              ? "text-gray-800 hover:bg-gray-100"
              : "text-white hover:bg-white/10"
          }`}
        >
          <svg
            className="h-7 w-7"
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

      {/* MOBILE MENU */}
      <nav
        id="mobile-nav"
        aria-label="Mobile navigation"
        aria-hidden={!open}
        className={`absolute inset-x-0 top-full z-[60] border-t px-4 pb-5 pt-3 shadow-xl backdrop-blur-xl transition-all duration-300 md:hidden ${
          lightHeader
            ? "border-gray-200 bg-white"
            : "border-white/15 bg-slate-950/95"
        } ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0 pointer-events-none"
        }`}
      >
        <ul className="container-bbm flex flex-col gap-1">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                aria-current={isActive(href) ? "page" : undefined}
                className={`relative block rounded-md px-3 py-3 text-base transition-colors ${
                  lightHeader
                    ? isActive(href)
                      ? "font-semibold text-emerald-700"
                      : "text-gray-700 hover:bg-gray-50"
                    : isActive(href)
                      ? "font-semibold text-emerald-400"
                      : "text-white/85 hover:bg-white/5"
                }`}
              >
                {label}

                {isActive(href) && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-3 right-3 h-0.5 ${
                      lightHeader ? "bg-emerald-600" : "bg-emerald-400"
                    }`}
                  />
                )}
              </Link>
            </li>
          ))}

          <li className="pt-2">
            <Link
              href="/contact"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className={`inline-flex min-h-[44px] w-full items-center justify-center rounded-md px-4 py-3 text-center text-sm font-semibold ${contactStyle}`}
            >
              Contact Us <span className="ml-2" aria-hidden="true">→</span>
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
