import Link from "next/link";
import { CITIES, PROFESSION_TYPES } from "@/lib/constants";
import { Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-forest-deep text-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo tone="paper" />
          <p className="mt-4 text-sm leading-6 text-paper/75">
            A KharchaWise marketplace in Nepal for booking accountants, Chartered Accountants, tax consultants, and auditors.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm text-paper/75">
            <li><Link className="hover:text-paper" href="/professionals">All professionals</Link></li>
            <li><Link className="hover:text-paper" href="/how-it-works">How booking works</Link></li>
            <li><Link className="hover:text-paper" href="/for-professionals">Join as a professional</Link></li>
            <li><Link className="hover:text-paper" href="/register">Create an account</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Practices</h2>
          <ul className="mt-3 space-y-2 text-sm text-paper/75">
            {PROFESSION_TYPES.slice(0, 6).map((item) => (
              <li key={item.slug}>
                <Link className="hover:text-paper" href={`/professionals/practice/${item.slug}`}>
                  {item.plural}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Cities</h2>
          <ul className="mt-3 space-y-2 text-sm text-paper/75">
            {CITIES.slice(0, 6).map((city) => (
              <li key={city.slug}>
                <Link className="hover:text-paper" href={`/professionals/city/${city.slug}`}>
                  Accountants in {city.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs leading-5 text-paper/60 sm:px-6">
          Professionals are independent. KharchaWise reviews uploaded licences and certificates before a profile is listed. Fees are set by the professional.
        </p>
      </div>
    </footer>
  );
}
