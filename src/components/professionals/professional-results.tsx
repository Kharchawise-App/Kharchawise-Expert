import { listProfessionals, type CatalogFilters } from "@/lib/services/catalog.service";
import { ProfessionalCard } from "@/components/professionals/professional-card";
import { Banner } from "@/components/ui/banner";

export async function ProfessionalResults({
  filters,
  empty,
}: {
  filters: CatalogFilters;
  empty: string;
}) {
  let professionals: Awaited<ReturnType<typeof listProfessionals>> = [];
  let failed = false;
  try {
    professionals = await listProfessionals(filters);
  } catch (error) {
    console.error(error);
    failed = true;
  }

  if (failed) {
    return (
      <Banner tone="warning">
        The directory is temporarily unavailable. Please try again shortly.
      </Banner>
    );
  }

  if (professionals.length === 0) {
    return (
      <p className="rounded-3xl border border-dashed border-line bg-card px-5 py-12 text-center text-muted">
        {empty}
      </p>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {professionals.map((professional) => (
        <li key={professional.id}>
          <ProfessionalCard professional={professional} />
        </li>
      ))}
    </ul>
  );
}
