import { initials } from "@/lib/format";

export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const dimension = size === "lg" ? "size-16 text-xl" : "size-12 text-sm";
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-2xl bg-forest font-semibold text-paper ${dimension}`}
    >
      {initials(name)}
    </span>
  );
}
