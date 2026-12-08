"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Badge, statusTone } from "@/components/ui/badge";
import { VERIFICATION_LABELS } from "@/lib/constants";

type Item = { href: string; label: string; exact?: boolean };

function itemsFor(role: string): Item[] {
  if (role === "ADMIN") {
    return [
      { href: "/dashboard", label: "Overview", exact: true },
      { href: "/dashboard/admin/verifications", label: "Verification" },
      { href: "/dashboard/bookings", label: "Bookings" },
      { href: "/dashboard/admin/clients", label: "Clients" },
    ];
  }
  if (role === "PROFESSIONAL") {
    return [
      { href: "/dashboard", label: "Overview", exact: true },
      { href: "/dashboard/practice", label: "My practice" },
      { href: "/dashboard/bookings", label: "Bookings" },
    ];
  }
  return [
    { href: "/dashboard", label: "Overview", exact: true },
    { href: "/dashboard/bookings", label: "Bookings" },
    { href: "/professionals", label: "Find a professional" },
  ];
}

export function DashboardShell({
  user,
  professionalStatus,
  children,
}: {
  user: { name: string; email: string; role: string };
  professionalStatus: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const items = itemsFor(user.role);

  return (
    <div className="mx-auto grid min-h-screen max-w-6xl gap-6 px-4 py-5 sm:px-6 lg:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-5 lg:self-start">
        <Logo />
        <div className="mt-5 rounded-3xl border border-line bg-card p-4">
          <p className="font-semibold">{user.name}</p>
          <p className="truncate text-sm text-muted">{user.email}</p>
          {professionalStatus ? (
            <div className="mt-3">
              <Badge tone={statusTone(professionalStatus)}>{VERIFICATION_LABELS[professionalStatus]}</Badge>
            </div>
          ) : (
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-muted">
              {user.role === "ADMIN" ? "Admin" : "Client"}
            </p>
          )}
        </div>
        <nav className="mt-4 flex gap-2 overflow-x-auto lg:flex-col" aria-label="Dashboard">
          {items.map((item) => {
            const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-2xl px-3 py-2.5 text-sm font-semibold ${active ? "bg-forest text-paper" : "text-ink hover:bg-white"}`}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <form action="/api/auth/logout" method="post" className="mt-4">
          <button type="submit" className="text-sm font-semibold text-muted hover:text-ink">
            Sign out
          </button>
        </form>
      </aside>
      <div className="min-w-0 pb-12">{children}</div>
    </div>
  );
}
