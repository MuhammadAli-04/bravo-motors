import { redirect } from "next/navigation";
import { getActor } from "@/lib/auth";
import { Wordmark } from "@/components/ui/brand";
import { LoginForm } from "@/components/admin/LoginForm";

export default async function Login() {
  if (await getActor()) redirect("/admin");
  return (
    <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-10">
      <Wordmark />
      <h1 className="display mt-10 text-4xl">Sign in</h1>
      <p className="mt-2 text-ink-2">Manage stock, leads and prices.</p>
      <LoginForm />
      <p className="mt-8 border-t border-day-line pt-4 text-[0.8125rem] text-ink-2">
        Demo build: any email, passcode <code className="rounded-[2px] bg-day-2 px-1.5 py-0.5 font-semibold text-ink">bravo-demo</code>. The live site uses an email magic link instead.
      </p>
    </div>
  );
}
