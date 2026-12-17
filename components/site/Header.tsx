
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    { href: "/about", label: "About" },
    { href: "/industries", label: "Industries" },
    { href: "/capabilities", label: "Capabilities" },
    { href: "/services", label: "Services" },
    { href: "/projects", label: "Projects" },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const navLink = (href: string) =>
    `nav-link ${
      isActive(href) ? "font-semibold text-gray-900" : ""
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200">
      <div className="max-w-7xl mx-auto h-[76px] px-6 flex items-center justify-between">

        {/* BRAND LOGO */}
        <Link
          href="/"
          aria-label="PT Bhaskara Buana Mulya - Home"
          aria-current={pathname === "/" ? "page" : undefined}
          className="flex items-center shrink-0"
        >
          <Image
            src="/logo-bbm.png"
            alt="PT Bhaskara Buana Mulya"
            width={190}
            height={56}
            priority
            className="h-12 w-auto object-contain"
          />
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-8 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={navLink(link.href)}
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/contact"
            aria-current={pathname === "/contact" ? "page" : undefined}
            className="btn-outline ml-2"
          >
            Contact
          </Link>
        </nav>

        {/* MOBILE TOGGLE */}
        <button
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          className="md:hidden inline-flex items-center justify-center w-10 h-10
                     border border-gray-300 rounded-md hover:bg-gray-50 transition"
        >
          <div className="space-y-1.5">
            <span className="block w-5 h-px bg-gray-900" />
            <span className="block w-5 h-px bg-gray-900" />
            <span className="block w-5 h-px bg-gray-900" />
          </div>
        </button>
      </div>

      {/* MOBILE MENU */}
      <div
        id="mobile-navigation"
        className={`md:hidden overflow-hidden transition-all duration-200
        ${open ? "max-h-[420px] border-t border-gray-200" : "max-h-0"}`}
      >
        <nav className="flex flex-col px-6 py-6 gap-4 text-sm bg-white">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={navLink(link.href)}
              aria-current={isActive(link.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/contact"
            className="btn-primary mt-4 w-fit"
            aria-current={pathname === "/contact" ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            Contact
          </Link>
        </nav>
      </div>
    </header>
  );
}
