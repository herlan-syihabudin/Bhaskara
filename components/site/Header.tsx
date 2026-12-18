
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

  const navLink = (href: string) => {
    const active = isActive(href);

    return isHome
      ? `relative text-sm tracking-wide transition-colors duration-200
         ${active ? "font-semibold text-emerald-400" : "text-white/85 hover:text-emerald-400"}`
      : `relative text-sm tracking-wide transition-colors duration-200
         ${active ? "font-semibold text-emerald-700" : "text-gray-600 hover:text-emerald-700"}`;
  };

  const contactStyle = isHome
    ? "bg-emerald-600 text-white hover:bg-emerald-500"
    : "bg-slate-900 text-white hover:bg-emerald-700";

  return (
    <header
      className={
        isHome
          ? "absolute inset-x-0 top-0 z-50 border-b border-white/15 bg-transparent"
          : "sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur-xl"
      }
    >
      <div className="container-bbm flex min-h-[84px] items-center justify-between gap-5">

        {/* LOGO */}
        <Link
          href="/"
          aria-label="PT Bhaskara Buana Mulya - Home"
          className="flex shrink-0 items-center gap-3"
          onClick={() => setOpen(false)}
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
            className={`max-w-[155px] text-sm font-bold leading-tight tracking-tight sm:max-w-none sm:text-base ${
              isHome ? "text-white" : "text-gray-900"
            }`}
          >
            PT Bhaskara Buana Mulya
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-6 lg:gap-8 md:flex">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className={navLink(href)}>
              {label}
              {isActive(href) && (
                <span className="absolute -bottom-2 left-0 h-0.5 w-full bg-emerald-500" />
              )}
            </Link>
          ))}

          <Link
            href="/contact"
            className={`px-6 py-3 text-sm font-semibold tracking-wide transition-colors duration-200 ${contactStyle}`}
          >
            Contact <span className="ml-2">→</span>
          </Link>
        </nav>

        {/* MOBILE BUTTON */}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          className={`inline-flex items-center justify-center p-2 transition-colors md:hidden ${
            isHome
              ? "text-white hover:bg-white/10"
              : "text-gray-800 hover:bg-gray-100"
          }`}
        >
          <svg
            className="h-7 w-7"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.7}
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
              ? "border-white/15 bg-slate-950/95 backdrop-blur-xl"
              : "border-gray-200 bg-white"
          }`}
        >
          <ul className="container-bbm flex flex-col gap-1">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`block px-3 py-3 text-base transition-colors ${
                    isHome
                      ? isActive(href)
                        ? "font-semibold text-emerald-400"
                        : "text-white/85 hover:bg-white/5 hover:text-emerald-400"
                      : isActive(href)
                        ? "bg-gray-50 font-semibold text-emerald-700"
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
                className={`block px-4 py-3 text-center text-sm font-semibold ${contactStyle}`}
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
