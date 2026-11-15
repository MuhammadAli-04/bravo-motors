import { requireActor } from "@/lib/auth";
import { repo } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { UndoButton } from "@/components/admin/UndoButton";
export default async function Activity() {
  await requireActor();
  const log = await repo.listAudit(200);
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <div className="flex items-end justify-between gap-3"><h1 className="display text-3xl md:text-4xl">Activity</h1><UndoButton /></div>
      <p className="mt-1 text-ink-2">Who changed what, and when.</p>
      <ol className="mt-5 divide-y divide-day-line border-y border-day-line">
        {log.map((e) => (
          <li key={e.id} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
            <span className="num text-[0.8125rem] text-ink-2">{formatDate(e.created_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
            <div><p className="text-[0.9375rem]">{e.summary}</p><p className="text-[0.8125rem] text-ink-2">{e.actor}{e.after ? ` · ${Object.entries(e.after).map(([k, v]) => `${k}: ${String(v)}`).join(", ").slice(0, 120)}` : ""}</p></div>
          </li>
        ))}
        {!log.length && <li className="py-10 text-center text-ink-2">No changes yet. Mark a car sold from Stock and it shows here.</li>}
      </ol>
    </main>
  );
}
