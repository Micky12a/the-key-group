import { LogoMark } from "@/components/ui/Logo";
import { LoginForm } from "@/components/admin/UserForms";

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm border border-line bg-white p-7 shadow-sm">
        <div className="mb-6 flex items-center gap-3"><LogoMark className="size-11" /><div><p className="font-display text-lg font-bold leading-none text-brand">THE KEY GROUP</p><p className="mt-1 text-sm text-muted">Administration</p></div></div>
        <LoginForm />
      </div>
    </div>
  );
}
