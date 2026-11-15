import Link from "next/link";
import { getActor } from "@/lib/auth";
import { repo } from "@/lib/data";
import { Wordmark } from "@/components/ui/brand";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const actor = await getActor();
  const newLeads = actor ? (await repo.listLeads()).filter((l) => l.status === "new").length : 0;
  return (
    <div className="admin min-h-dvh pb-24 md:pb-0">
      {actor && (
        <header className="sticky top-0 z-30 border-b border-day-line bg-day/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
            <Link href="/admin" aria-label="Admin home"><Wordmark compact /></Link>
            <span className="rounded-[2px] bg-ink px-1.5 py-0.5 text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-day">Admin</span>
            <AdminNav newLeads={newLeads} />
            <Link href="/" target="_blank" className="ms-auto text-[0.875rem] font-medium text-ink-2 underline-offset-4 hover:underline">View site</Link>
          </div>
        </header>
      )}
      {children}
      {actor && <AdminNav newLeads={newLeads} part="bottom" />}
    </div>
  );
}
