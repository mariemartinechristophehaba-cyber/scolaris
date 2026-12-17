# Scolaris

La scolarité, sans impayés. Application React + TypeScript, données et sécurité sur Supabase, hébergement Vercel.

## Commandes
- `npm run build` : construit l'application dans `dist/`.
- `npm run check` : vérifie les types TypeScript.
- `npm test` : tests des calculs (montants, numéros, reprise des anciens paiements).

GitHub lance ces trois vérifications à chaque envoi (`.github/workflows/verification.yml`).

## Dossiers
- `src/` : écrans ; `public/` : styles, images, polices.
- `supabase/migrations/` : changements de la base faits depuis ce dépôt.
- `supabase/functions/` : fonctions Edge (connexion, inscription, équipe, paiement d'abonnement, QR, Chariow).
  Déploiement : `supabase functions deploy <nom> --no-verify-jwt` (chaque fonction vérifie elle-même le jeton).
- Structure complète de la base : `supabase/schema.sql` sur la branche `schema-base`, mise à jour chaque nuit.

## Sauvegardes
`.github/workflows/sauvegarde.yml` copie la base chaque nuit, chiffrée, gardée 30 jours dans les Artifacts de l'action.
À configurer une fois (GitHub > Settings > Secrets and variables > Actions) : `SUPABASE_DB_URL` et `BACKUP_PASSPHRASE`.
La marche à suivre pour restaurer est en tête du fichier.

Cahier des charges : `CAHIER_DES_CHARGES.md`.
