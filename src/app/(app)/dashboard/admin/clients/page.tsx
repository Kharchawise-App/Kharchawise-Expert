import { requirePageRole } from "@/lib/auth/current-user";
import { listClients } from "@/lib/services/admin.service";
import { formatNptDate } from "@/lib/format";
import { cardClass } from "@/lib/ui";

export const instant = false;

export default async function ClientsPage() {
  await requirePageRole(["ADMIN"]);
  const clients = await listClients();

  return (
    <div>
      <h1 className="font-serif text-4xl">Clients</h1>
      <p className="mt-2 text-muted">{clients.length} client {clients.length === 1 ? "account" : "accounts"}.</p>
      <ul className="mt-5 grid gap-3">
        {clients.map((client) => (
          <li key={client.id} className={`${cardClass} p-4`}>
            <p className="font-semibold">{client.name}</p>
            <p className="text-sm text-muted">{client.email} · {client.phone ?? "No phone"}</p>
            <p className="text-sm text-muted">Joined {formatNptDate(client.createdAt)} · {client.bookings} booking{client.bookings === 1 ? "" : "s"}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
