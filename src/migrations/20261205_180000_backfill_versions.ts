import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Data migration — create an initial version for every existing article/dossier.
 *
 * With drafts enabled, the admin list and edit views read the versions tables
 * (`_articles_v`, `_dossiers_v`). Documents created before drafts were enabled had
 * no version, so the admin list was empty. Each document gets one version that is an
 * exact copy of its current state (fields, locale texts, gallery relationships).
 *
 * Idempotent: documents that already have at least one version are skipped.
 * Relationship paths inside versions are prefixed with "version." (group field).
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  WITH v AS (
    INSERT INTO "_articles_v" ("parent_id", "version_category_id", "version_published_date", "version_author_id",
      "version_featured_image_id", "version_gallery_columns", "version_meta_image_id", "version_updated_at",
      "version_created_at", "version__status", "created_at", "updated_at", "latest", "autosave")
    SELECT a."id", a."category_id", a."published_date", a."author_id", a."featured_image_id",
      a."gallery_columns"::text::"enum__articles_v_version_gallery_columns", a."meta_image_id", a."updated_at",
      a."created_at", a."_status"::text::"enum__articles_v_version_status", a."updated_at", a."updated_at", true, false
    FROM "articles" a
    WHERE NOT EXISTS (SELECT 1 FROM "_articles_v" x WHERE x."parent_id" = a."id")
    RETURNING "id", "parent_id"
  ), l AS (
    INSERT INTO "_articles_v_locales" ("version_title", "version_slug", "version_excerpt", "version_content",
      "version_meta_title", "version_meta_description", "_locale", "_parent_id")
    SELECT al."title", al."slug", al."excerpt", al."content", al."meta_title", al."meta_description", al."_locale", v."id"
    FROM v JOIN "articles_locales" al ON al."_parent_id" = v."parent_id"
    RETURNING 1
  )
  INSERT INTO "_articles_v_rels" ("order", "parent_id", "path", "media_id")
  SELECT r."order", v."id", 'version.' || r."path", r."media_id"
  FROM v JOIN "articles_rels" r ON r."parent_id" = v."parent_id";

  WITH v AS (
    INSERT INTO "_dossiers_v" ("parent_id", "version_category_id", "version_published_date", "version_author_id",
      "version_featured_image_id", "version_gallery_columns", "version_meta_image_id", "version_updated_at",
      "version_created_at", "version__status", "created_at", "updated_at", "latest", "autosave")
    SELECT d."id", d."category_id", d."published_date", d."author_id", d."featured_image_id",
      d."gallery_columns"::text::"enum__dossiers_v_version_gallery_columns", d."meta_image_id", d."updated_at",
      d."created_at", d."_status"::text::"enum__dossiers_v_version_status", d."updated_at", d."updated_at", true, false
    FROM "dossiers" d
    WHERE NOT EXISTS (SELECT 1 FROM "_dossiers_v" x WHERE x."parent_id" = d."id")
    RETURNING "id", "parent_id"
  ), l AS (
    INSERT INTO "_dossiers_v_locales" ("version_title", "version_slug", "version_excerpt", "version_content",
      "version_meta_title", "version_meta_description", "_locale", "_parent_id")
    SELECT dl."title", dl."slug", dl."excerpt", dl."content", dl."meta_title", dl."meta_description", dl."_locale", v."id"
    FROM v JOIN "dossiers_locales" dl ON dl."_parent_id" = v."parent_id"
    RETURNING 1
  )
  INSERT INTO "_dossiers_v_rels" ("order", "parent_id", "path", "media_id")
  SELECT r."order", v."id", 'version.' || r."path", r."media_id"
  FROM v JOIN "dossiers_rels" r ON r."parent_id" = v."parent_id";`)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Versions created here are indistinguishable from later ones; nothing to undo safely.
}
