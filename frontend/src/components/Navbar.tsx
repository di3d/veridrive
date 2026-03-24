"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import WalletConnect from "@/components/WalletConnect";

const LINKS = [
  { href: "/issue", label: "Issue IDP" },
  { href: "/verify", label: "Verify" },
  { href: "/revoke", label: "Revoke" },
  { href: "/admin", label: "Admin" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <nav className="border-b border-gray-800 px-6 py-4">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-blue-400 tracking-tight">
          VeriDrive
        </Link>

        {/* Desktop */}
        <div className="hidden sm:flex items-center gap-6 text-sm">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`transition ${pathname === href ? "text-white font-semibold" : "text-gray-400 hover:text-white"}`}
            >
              {label}
            </Link>
          ))}
          <WalletConnect />
        </div>

        {/* Mobile — hamburger */}
        <button
          className="sm:hidden text-gray-400 hover:text-white transition"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="sm:hidden mt-4 flex flex-col gap-4 text-sm pb-2">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`transition ${pathname === href ? "text-white font-semibold" : "text-gray-400 hover:text-white"}`}
            >
              {label}
            </Link>
          ))}
          <WalletConnect />
        </div>
      )}
    </nav>
  );
}
