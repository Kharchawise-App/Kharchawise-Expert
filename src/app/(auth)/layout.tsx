import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <Link href="/professionals" className="text-sm font-semibold text-forest">
          Browse professionals
        </Link>
      </header>
      <main id="main">{children}</main>
    </>
  );
}
