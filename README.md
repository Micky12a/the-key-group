# The Key Group : site Next.js + Supabase

Site vitrine et catalogue d'import-export Chine / Afrique de l'Ouest. Trois langues (français, anglais, chinois simplifié), commande via WhatsApp, administration en français.

## Démarrage rapide

```bash
npm install
cp .env.example .env.local   # puis remplir les valeurs
npm run dev                  # http://localhost:3000
```

Sans variables Supabase, le site tourne en **mode démonstration** (données d'exemple intégrées). L'admin demande, elle, Supabase.

## 1. Créer la base Supabase

1. Créer un projet sur supabase.com (choisir une région proche du Bénin, par exemple Europe).
2. **SQL Editor** : exécuter `supabase/schema.sql`, puis `supabase/seed.sql` (données de démonstration, à supprimer ensuite depuis l'admin).
3. **Project Settings > API** : copier l'URL, la clé `anon` et la clé `service_role` dans `.env.local`.
4. **Authentication > Users > Add user** : créer le compte du patron (email + mot de passe, cocher « Auto confirm »). **Le tout premier compte devient propriétaire** automatiquement. Les suivants se créent ensuite depuis l'admin, page Utilisateurs.
5. Aller sur `/admin` et se connecter.

Dans Authentication > Providers, désactiver les inscriptions libres (« Allow new users to sign up ») : seuls les comptes créés par le propriétaire doivent exister.

## 2. Traduction automatique

Quand le patron enregistre un article, un arrivage, une FAQ, etc. en français, le serveur traduit en anglais et en chinois **en arrière-plan** (l'enregistrement n'attend jamais).

- Renseigner `ANTHROPIC_API_KEY` (côté serveur uniquement). Modèle par défaut : `claude-haiku-5-5` (réglable via `TRANSLATION_MODEL`).
- Chaque champ garde un statut par langue : **Auto**, **Relu**, **À revoir**.
- Corriger une traduction à la main la passe en **Relu** ; elle n'est plus jamais écrasée. Si le français change ensuite, elle passe en « À revoir » et l'admin décide de retraduire.
- Bouton **Retraduire** sur chaque champ, et page **Traductions** pour valider par lots.
- Un glossaire métier (MOQ, lot, arrivage, FCFA…) est envoyé avec chaque traduction : voir `src/lib/translate.ts`.
- Règle d'affichage : catalogue et arrivages montrent la traduction automatique tout de suite ; les **pages légales** n'affichent EN et 中文 qu'une fois « Relu » (sinon repli sur le français).

## 3. Déploiement

Vercel convient (importer le dépôt, ajouter les variables d'environnement). Le projet n'utilise **aucune police Google ni script tiers** : les polices sont embarquées (`@fontsource`), le chinois utilise les polices du système.

**À tester tôt : l'accès depuis la Chine continentale.** Le patron publiera depuis son téléphone en Chine. Avant d'aller plus loin, faire tester : ouverture de `/admin`, enregistrement d'un article, envoi d'une photo. Si Supabase ou Vercel sont trop lents, le point à remplacer est l'envoi des photos (`src/components/admin/PhotoUploader.tsx`) ; les photos sont déjà réduites à 1600 px avant l'envoi.

## 4. Ce qu'il reste à faire côté client

- **Logo** : `public/logo-mark.png` a été extrait de l'image fournie (210 px, fond transparent). Le remplacer par le fichier d'origine (SVG ou PNG haute résolution) si possible.
- **Textes à compléter** (marqués `[à compléter]`) : histoire, adresse, horaires, pays desservis, garanties et douane (FAQ). Tout se modifie dans l'admin, Contenu du site.
- **Pages légales** : brouillons à faire valider par un juriste (droit béninois sur la protection des données personnelles) et relire en chinois par un natif.
- **Chiffres et témoignages** : n'ajouter que des éléments réels et vérifiables.
- **Taux yuan/FCFA** : réglé dans Contenu du site, Réglages (83 par défaut, valeur de démonstration).
- **Photos** : bannières de l'accueil, base, équipe en Chine, articles. Sans photo, un visuel aux couleurs de la marque s'affiche.

## 5. Organisation du code

```
messages/            textes fixes du site (fr.json, en.json, zh.json)
supabase/            schema.sql (tables, sécurité RLS, stockage) et seed.sql
src/app/[locale]/    pages publiques (accueil, catalogue, arrivages, sourcing, à propos, FAQ, contact, légal)
src/app/admin/       administration (en français uniquement)
src/app/api/lead/    enregistrement des demandes (anti-spam : champ piège + limite par IP)
src/components/      layout, accueil, catalogue, formulaires, admin
src/lib/             données, WhatsApp, traduction, formats, SEO
```

- URL par langue : `/fr/...`, `/en/...`, `/zh/...`, avec balises `hreflang`, sitemap et données structurées (Product, FAQ, Organization).
- Les numéros WhatsApp, le taux, les modèles de messages et les liens de réseaux sont dans la table `settings` (admin, Réglages).
- Les demandes (sourcing, commande, visite, réservation de lot, contact) sont enregistrées avec un numéro de dossier `L-XXXXXX`, repris dans le message WhatsApp.
- Rôles : **propriétaire** (tout) et **employé** (articles, arrivages, demandes, traductions). La sécurité est appliquée dans la base (RLS), pas seulement dans l'interface.
- Cookies : seuls des cookies nécessaires sont utilisés. La mesure d'audience (Plausible) n'est chargée que si `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` est renseigné **et** que le visiteur accepte.

## Ajouter une 4e langue plus tard

Ajouter le code dans `src/i18n/routing.ts`, créer `messages/<code>.json`, ajouter la langue dans `TR_TABLES`/`LANGS` de `src/lib/translate.ts` et dans les formulaires de l'admin (`TrField.tsx`).
