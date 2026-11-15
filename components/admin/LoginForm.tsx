"use client";
import { useActionState } from "react";
import { login } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-8 grid gap-4">
      <label className="grid gap-1.5"><span className="text-[0.875rem] font-medium">Email</span><input name="email" type="email" required autoComplete="email" className="field" /></label>
      <label className="grid gap-1.5"><span className="text-[0.875rem] font-medium">Passcode</span><input name="passcode" type="password" required autoComplete="current-password" className="field" /></label>
      {state?.error && <p role="alert" className="text-[0.875rem] text-danger">{state.error}</p>}
      <button className="btn btn-primary h-12" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
