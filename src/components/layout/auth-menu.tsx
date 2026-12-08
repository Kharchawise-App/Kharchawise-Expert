import Link from "next/link";
import { readSession } from "@/lib/auth/session";
import { primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

export async function AuthMenu() {
  const session = await readSession();

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className={secondaryButtonClass}>
          Sign in
        </Link>
        <Link href="/register" className={primaryButtonClass}>
          Get started
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <p className="hidden text-sm text-muted sm:block">
        Hello, <span className="font-semibold text-ink">{session.name.split(" ")[0]}</span>
      </p>
      <Link href="/dashboard" className={primaryButtonClass}>
        Dashboard
      </Link>
    </div>
  );
}
