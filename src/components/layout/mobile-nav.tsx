"use client";

import { useState } from "react";
import Link from "next/link";

const links = [
  { href: "/professionals", label: "Find a professional" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/for-professionals", label: "For CAs" },
];

export function MobileNav({ auth }: { auth: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Close" : "Menu"}
      </button>
      {open ? (
        <div id="mobile-menu" className="absolute inset-x-0 top-full border-b border-line bg-paper px-4 py-4 shadow-lg">
          <nav className="grid gap-1" aria-label="Mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-2xl px-3 py-3 text-base font-medium hover:bg-white"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 border-t border-line pt-3">{auth}</div>
        </div>
      ) : null}
    </div>
  );
}
