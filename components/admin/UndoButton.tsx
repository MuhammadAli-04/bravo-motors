"use client";
import { useState, useTransition } from "react";
import { undoLast } from "@/app/admin/actions";
export function UndoButton() {
  const [msg, setMsg] = useState<string | null>(null);
  const [p, start] = useTransition();
  return (
    <div className="flex items-center gap-3">
      {msg && <span role="status" className="text-[0.875rem] text-ink-2">{msg}</span>}
      <button className="btn btn-secondary" disabled={p} onClick={() => start(async () => { const s = await undoLast(); setMsg(s ? `Undone: ${s}` : "Nothing to undo"); })}>Undo last status change</button>
    </div>
  );
}
