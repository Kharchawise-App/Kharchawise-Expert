import Link from "next/link";
import { CITIES, PROFESSION_TYPES, SPECIALIZATIONS } from "@/lib/constants";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

export function DirectoryFilters({
  q,
  city,
  type,
  specialization,
}: {
  q: string;
  city: string;
  type: string;
  specialization: string;
}) {
  return (
    <form action="/professionals" method="get" className="grid gap-3 rounded-3xl border border-line bg-card p-4 md:grid-cols-5">
      <div className="md:col-span-2">
        <label htmlFor="q" className="mb-1.5 block text-sm font-medium">
          What do you need?
        </label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="VAT, audit, virtual CFO"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="type" className="mb-1.5 block text-sm font-medium">
          Profession
        </label>
        <select id="type" name="type" defaultValue={type} className={inputClass}>
          <option value="">Any</option>
          {PROFESSION_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="city" className="mb-1.5 block text-sm font-medium">
          City
        </label>
        <input id="city" name="city" list="city-list" defaultValue={city} placeholder="Any city" className={inputClass} />
        <datalist id="city-list">
          {CITIES.map((item) => (
            <option key={item.slug} value={item.name} />
          ))}
        </datalist>
      </div>
      <div className="flex items-end gap-2">
        <button className={`${primaryButtonClass} w-full`} type="submit">
          Search
        </button>
      </div>
      <div className="md:col-span-5">
        <label htmlFor="specialization" className="mb-1.5 block text-sm font-medium">
          Specialisation
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select id="specialization" name="specialization" defaultValue={specialization} className={inputClass}>
            <option value="">Any specialisation</option>
            {SPECIALIZATIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <Link href="/professionals" className={secondaryButtonClass}>
            Clear
          </Link>
        </div>
      </div>
    </form>
  );
}
