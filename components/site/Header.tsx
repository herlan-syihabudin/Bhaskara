
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === "/";

  const links = [
    { href: "/about", label: "About" },
    { href: "/industries", label: "Industries" },
    { href: "/capabilities", label: "Capabilities" },
    { href: "/services", label: "Services" },
    { href: "/projects", label: "Projects" },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const headerTheme = isHome
    ? "bg-slate-950/80 border-white/10 text-white"
    : "bg-white/95 border-gray-200 text-gray-900";

  const navLink = (href: string) => {
    const active = isActive(href);

    if (isHome) {
      return `text-sm tracking-wide transition-colors duration-200 ${
        active
          ? "font-semibold text-emerald-400"
          : "text-white/80 hover:text-emerald-400"
      }`;
    }

    return `text-sm tracking-wide transition-colors duration-200 ${
      active
        ? "font-semibold text-emerald-700"
        : "text-gray-600 hover:text-emerald-700"
    }`;
  };

  const contactStyle = isHome
    ? "bg-emerald-600 text-white hover:bg-emerald-500"
    : "bg-slate-900 text-white hover:bg-emerald-700";

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300 ${headerTheme}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

        {/* LOGO + COMPANY NAME */}

        <Link
          href="/"
          aria-label="PT Bhaskara Buana Mulya - Home"
          className="flex shrink-0 items-center gap-3"
        >
          <Image
            src="/logo-bbm.png"
            alt="Logo PT Bhaskara Buana Mulya"
            width={120}
            height={36}
            priority
            className="h-10 w-auto object-contain"
          />

          <span
            className={`text-sm font-bold leading-tight tracking-tight sm:text-base ${
              isHome ? "text-white" : "text-gray-900"
            }`}
          >
            PT Bhaskara Buana Mulya
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}

        <nav className="hidden items-center gap-7 md:flex lg:gap-9">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={navLink(href)}
            >
              {label}
            </Link>
          ))}

          <Link
            href="/contact"
            className={`rounded-none px-5 py-3 text-sm font-semibold tracking-wide transition-colors duration-200 ${contactStyle}`}
          >
            Contact
            <span className="ml-2">→</span>
          </Link>
        </nav>

        {/* MOBILE MENU BUTTON */}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          className={`inline-flex items-center justify-center rounded-md p-2 transition md:hidden ${
            isHome
              ? "text-white hover:bg-white/10"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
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

      {open && (
        <nav
          id="mobile-nav"
          className={`border-t px-4 pb-5 pt-3 md:hidden ${
            isHome
              ? "border-white/10 bg-slate-950"
              : "border-gray-200 bg-white"
          }`}
        >
          <ul className="flex flex-col gap-1">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-sm px-3 py-3 text-base transition ${
                    isHome
                      ? isActive(href)
                        ? "bg-white/10 font-semibold text-emerald-400"
                        : "text-white/80 hover:bg-white/5 hover:text-white"
                      : isActive(href)
                        ? "bg-emerald-50 font-semibold text-emerald-700"
                        : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {label}
                </Link>
              </li>
            ))}

            <li className="pt-2">
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className={`block px-4 py-3 text-center text-sm font-semibold tracking-wide transition ${contactStyle}`}
              >
                Contact Us →
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
