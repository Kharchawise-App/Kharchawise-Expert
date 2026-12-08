import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { AuthMenu } from "@/components/layout/auth-menu";
import { MobileNav } from "@/components/layout/mobile-nav";

const links = [
  { href: "/professionals", label: "Find a professional" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/for-professionals", label: "For CAs" },
];

function AuthFallback() {
  return <div className="h-11 w-36 animate-pulse rounded-full bg-line" />;
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden md:block">
          <Suspense fallback={<AuthFallback />}>
            <AuthMenu />
          </Suspense>
        </div>
        <MobileNav
          auth={
            <Suspense fallback={<AuthFallback />}>
              <AuthMenu />
            </Suspense>
          }
        />
      </div>
    </header>
  );
}
