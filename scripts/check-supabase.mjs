const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "")
  .trim()
  .replace(/^["']|["']$/g, "");

let url = rawUrl;
try {
  url = new URL(rawUrl).origin;
} catch {
  // Garde rawUrl si ce n'est pas une URL valide
}

const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "")
  .trim()
  .replace(/^["']|["']$/g, "");

console.log("URL lue :", JSON.stringify(url));

if (!url || !key) {
  console.error("Erreur : NEXT_PUBLIC_SUPABASE_URL ou NEXT_PUBLIC_SUPABASE_ANON_KEY manquant dans .env.local");
  process.exit(1);
}

const headers = key.startsWith("sb_")
  ? { apikey: key }
  : { apikey: key, Authorization: `Bearer ${key}` };

const res = await fetch(`${url}/rest/v1/poles?select=slug&limit=1`, { headers });

if (!res.ok) {
  const body = await res.text();
  console.error(`Échec HTTP ${res.status} : ${body}`);
  process.exit(1);
}

console.log("Connexion OK");