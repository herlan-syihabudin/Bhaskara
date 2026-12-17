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
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-200">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        
{/* Logo + Company Name */}
<Link
  href="/"
  aria-label="PT Bhaskara Buana Mulya"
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

  <span className="text-sm font-bold leading-tight tracking-tight text-gray-900 sm:text-base">
    PT Bhaskara Buana Mulya
  </span>
</Link>


        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 md:flex">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className={navLink(href)}>
              {label}
            </Link>
          ))}
          <Link
            href="/contact"
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 transition-colors"
          >
            Contact
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-md p-2 text-gray-700 hover:bg-gray-100 md:hidden"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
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

      {/* Mobile nav */}
      {open && (
        <nav
          id="mobile-nav"
          className="border-t border-gray-200 bg-white px-4 pb-4 pt-2 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-md px-3 py-2 text-base ${navLink(href)} ${
                    isActive(href) ? "bg-gray-100" : "hover:bg-gray-50"
                  }`}
                >
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="mt-2 block rounded-md bg-gray-900 px-3 py-2 text-center text-base font-medium text-white hover:bg-gray-700"
              >
                Contact
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
