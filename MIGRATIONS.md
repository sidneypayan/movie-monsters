# Migrations Guide

## ⚠️ IMPORTANT : Avant chaque déploiement

Vérifiez si de nouveaux fichiers apparaissent dans `src/migrations/` !

## Workflow des migrations

### 1. Quand vous modifiez le schéma Payload
- Ajout/modification de champs dans les collections
- Création de nouvelles collections
- Modification de globals

### 2. En développement local
```bash
npm run dev
# Payload génère automatiquement les fichiers de migration dans src/migrations/

# Testez la migration localement
npm run payload migrate
```

### 3. Déploiement en production

#### Étape A : Exécuter le SQL dans Supabase
1. Ouvrez le fichier `.ts` généré dans `src/migrations/`
2. Copiez le SQL de la fonction `up()`
3. Exécutez-le dans Supabase SQL Editor

#### Étape B : Enregistrer la migration
```sql
-- Remplacez le nom par celui de votre migration
INSERT INTO payload_migrations (name, batch, created_at, updated_at)
VALUES ('YYYYMMDD_HHMMSS_nom_de_la_migration', 1, NOW(), NOW());
```

#### Étape C : Vérification
```sql
-- Vérifiez que toutes les migrations sont enregistrées
SELECT * FROM payload_migrations ORDER BY created_at DESC;
```

### 4. Commit et déploiement
```bash
git add src/migrations/*
git commit -m "feat: Add migration for X"
git push
```

## Vérifier les migrations en prod

```sql
SELECT * FROM payload_migrations ORDER BY created_at DESC;
```

Comparez avec les fichiers dans `src/migrations/index.ts`.

## ⚠️ Local = base de PROD
Le `.env` local pointe sur la base Supabase de production et `push: false` est activé :
le schéma ne change **que** via les migrations. Avant d'appliquer une migration, la tester
à blanc dans une transaction (`BEGIN; ... ROLLBACK;`) : PostgreSQL annule aussi les DDL.

`payload migrate:create` pose des questions interactives (colonne créée ou renommée ?) :
relire le SQL généré, en particulier les `DROP COLUMN`.

## Migrations actuelles
- ✅ `20260126_191327_add_site_stats` - Table site_stats créée
- ✅ `20260217_043323_add_dossiers` - Collection dossiers
- ✅ `20261205_172533_baseline_sync` - Rattrapage du schéma appliqué par l'ancien mode push (enregistrée, **non exécutée**)
- ✅ `20261205_172806_drafts_versions` - Brouillons + historique (articles, dossiers) ; `status` copié dans `_status`
- ✅ `20261205_173500_enable_rls` - RLS activée sur toutes les tables (bloque l'API REST Supabase ; Payload non affecté)
- ✅ `20261205_180000_backfill_versions` - Version initiale de chaque article/dossier (sans elle, la liste de l'admin est vide quand on active les brouillons sur des documents existants)

## À faire plus tard
- Supprimer l'ancienne colonne `status` (remplacée par `_status`), une fois le lot 2 validé en prod :
  `ALTER TABLE articles DROP COLUMN status; ALTER TABLE dossiers DROP COLUMN status;`
