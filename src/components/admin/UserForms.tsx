"use client";
import { useActionState, useTransition } from "react";
import { createUser, deleteUser, login, setUserRole, type FormState } from "@/app/admin/actions";

export function LoginForm() {
  const [state, run, pending] = useActionState(login, {} as FormState);
  return (
    <form action={run} className="space-y-4">
      <div><label htmlFor="email" className="label">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>
      <div><label htmlFor="password" className="label">Mot de passe</label><input id="password" name="password" type="password" required autoComplete="current-password" className="field" /></div>
      {state.error && <p role="alert" className="text-sm font-medium text-alert">{state.error}</p>}
      <button disabled={pending} className="btn btn-primary w-full">{pending ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}

export function NewUserForm() {
  const [state, run, pending] = useActionState(createUser, {} as FormState);
  return (
    <form action={run} className="grid gap-4 border border-line bg-white p-5 sm:grid-cols-2">
      <div><label className="label">Nom</label><input name="name" className="field" /></div>
      <div><label className="label">Email *</label><input name="email" type="email" required className="field" /></div>
      <div><label className="label">Mot de passe (8 caractères min.) *</label><input name="password" type="text" minLength={8} required className="field" autoComplete="off" /></div>
      <div><label className="label">Rôle</label><select name="role" className="field"><option value="staff">Employé</option><option value="owner">Propriétaire</option></select></div>
      <div className="flex items-center gap-3 sm:col-span-2"><button disabled={pending} className="btn btn-primary">{pending ? "Création…" : "Créer le compte"}</button><p className={`text-sm ${state.error ? "text-alert" : "text-brand-700"}`}>{state.error ?? state.message}</p></div>
    </form>
  );
}

export function UserRow({ id, name, role, self }: { id: string; name: string; role: string; self: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className={`flex flex-wrap items-center gap-3 ${pending ? "opacity-60" : ""}`}>
      <select defaultValue={role} disabled={self} onChange={(e) => start(() => setUserRole(id, e.target.value as "owner" | "staff"))} className="field w-auto py-1.5 text-sm" aria-label={`Rôle de ${name}`}>
        <option value="owner">Propriétaire</option><option value="staff">Employé</option>
      </select>
      {!self && <button type="button" className="text-sm text-alert hover:underline" onClick={() => { if (confirm(`Supprimer le compte de ${name} ?`)) start(() => deleteUser(id)); }}>Supprimer</button>}
    </div>
  );
}
