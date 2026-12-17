export default function Offline() {
  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm border border-line bg-white p-7 text-center shadow-sm">
        <h1 className="font-display text-xl font-bold">Connexion indisponible</h1>
        <p className="mt-2 text-[15px] text-muted">
          Impossible de joindre le serveur pour le moment. Vous restez connecté : rien n’est perdu. Vérifiez votre connexion Internet puis réessayez.
        </p>
        <a href="/admin" className="btn btn-primary mt-5">Réessayer</a>
      </div>
    </div>
  );
}