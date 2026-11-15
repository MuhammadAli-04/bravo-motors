import { requireActor } from "@/lib/auth";
import { repo } from "@/lib/data";
import { LeadsInbox } from "@/components/admin/LeadsInbox";
export default async function Leads() {
  await requireActor();
  const leads = await repo.listLeads();
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="heading text-3xl md:text-4xl">Leads</h1>
      <p className="mt-1 text-ink-2">Enquiries, test drives, valuations and alerts. Reply in one tap.</p>
      <div className="mt-5"><LeadsInbox leads={leads} /></div>
    </main>
  );
}
