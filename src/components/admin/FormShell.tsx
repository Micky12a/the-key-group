"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/admin/actions";

/** Formulaire relié à une action serveur, avec barre d'enregistrement collée en bas (pensée pour le téléphone). */
export default function FormShell({ action, children, label = "Enregistrer", extra }: { action: (s: FormState, fd: FormData) => Promise<FormState>; children: React.ReactNode; label?: string; extra?: React.ReactNode }) {
  const [state, run, pending] = useActionState(action, {} as FormState);
  return (
    <form action={run} className="pb-24">
      <div className="space-y-5">{children}</div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 p-3 backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button type="submit" disabled={pending} className="btn btn-primary min-w-40">{pending ? "Enregistrement…" : label}</button>
          {extra}
          <p role="status" className={`text-sm ${state.error ? "font-medium text-alert" : "text-brand-700"}`}>{state.error ?? state.message}</p>
        </div>
      </div>
    </form>
  );
}
