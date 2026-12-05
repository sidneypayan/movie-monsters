import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum__articles_v_version_gallery_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum__articles_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__articles_v_published_locale" AS ENUM('fr');
  CREATE TYPE "public"."enum__dossiers_v_version_gallery_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum__dossiers_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__dossiers_v_published_locale" AS ENUM('fr');
  CREATE TABLE "_articles_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_category_id" integer,
  	"version_published_date" timestamp(3) with time zone,
  	"version_author_id" integer,
  	"version_featured_image_id" integer,
  	"version_gallery_columns" "enum__articles_v_version_gallery_columns" DEFAULT '3',
  	"version_meta_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__articles_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__articles_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_articles_v_locales" (
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_excerpt" varchar,
  	"version_content" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_articles_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_dossiers_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_category_id" integer,
  	"version_published_date" timestamp(3) with time zone,
  	"version_author_id" integer,
  	"version_featured_image_id" integer,
  	"version_gallery_columns" "enum__dossiers_v_version_gallery_columns" DEFAULT '3',
  	"version_meta_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__dossiers_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__dossiers_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_dossiers_v_locales" (
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_excerpt" varchar,
  	"version_content" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_dossiers_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "articles" ALTER COLUMN "category_id" DROP NOT NULL;
  ALTER TABLE "articles" ALTER COLUMN "published_date" DROP NOT NULL;
  ALTER TABLE "articles" ALTER COLUMN "author_id" DROP NOT NULL;
  ALTER TABLE "articles_locales" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "articles_locales" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "articles_locales" ALTER COLUMN "content" DROP NOT NULL;
  ALTER TABLE "dossiers" ALTER COLUMN "category_id" DROP NOT NULL;
  ALTER TABLE "dossiers" ALTER COLUMN "published_date" DROP NOT NULL;
  ALTER TABLE "dossiers" ALTER COLUMN "author_id" DROP NOT NULL;
  ALTER TABLE "dossiers_locales" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "dossiers_locales" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "dossiers_locales" ALTER COLUMN "content" DROP NOT NULL;
  ALTER TABLE "articles" ADD COLUMN "_status" "enum_articles_status" DEFAULT 'draft';
  ALTER TABLE "dossiers" ADD COLUMN "_status" "enum_dossiers_status" DEFAULT 'draft';
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_parent_id_articles_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."articles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_category_id_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_author_id_users_id_fk" FOREIGN KEY ("version_author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_featured_image_id_media_id_fk" FOREIGN KEY ("version_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v_locales" ADD CONSTRAINT "_articles_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v_rels" ADD CONSTRAINT "_articles_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v_rels" ADD CONSTRAINT "_articles_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_dossiers_v" ADD CONSTRAINT "_dossiers_v_parent_id_dossiers_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."dossiers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_dossiers_v" ADD CONSTRAINT "_dossiers_v_version_category_id_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_dossiers_v" ADD CONSTRAINT "_dossiers_v_version_author_id_users_id_fk" FOREIGN KEY ("version_author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_dossiers_v" ADD CONSTRAINT "_dossiers_v_version_featured_image_id_media_id_fk" FOREIGN KEY ("version_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_dossiers_v" ADD CONSTRAINT "_dossiers_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_dossiers_v_locales" ADD CONSTRAINT "_dossiers_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_dossiers_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_dossiers_v_rels" ADD CONSTRAINT "_dossiers_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_dossiers_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_dossiers_v_rels" ADD CONSTRAINT "_dossiers_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "_articles_v_parent_idx" ON "_articles_v" USING btree ("parent_id");
  CREATE INDEX "_articles_v_version_version_category_idx" ON "_articles_v" USING btree ("version_category_id");
  CREATE INDEX "_articles_v_version_version_author_idx" ON "_articles_v" USING btree ("version_author_id");
  CREATE INDEX "_articles_v_version_version_featured_image_idx" ON "_articles_v" USING btree ("version_featured_image_id");
  CREATE INDEX "_articles_v_version_version_meta_image_idx" ON "_articles_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_articles_v_version_version_updated_at_idx" ON "_articles_v" USING btree ("version_updated_at");
  CREATE INDEX "_articles_v_version_version_created_at_idx" ON "_articles_v" USING btree ("version_created_at");
  CREATE INDEX "_articles_v_version_version__status_idx" ON "_articles_v" USING btree ("version__status");
  CREATE INDEX "_articles_v_created_at_idx" ON "_articles_v" USING btree ("created_at");
  CREATE INDEX "_articles_v_updated_at_idx" ON "_articles_v" USING btree ("updated_at");
  CREATE INDEX "_articles_v_snapshot_idx" ON "_articles_v" USING btree ("snapshot");
  CREATE INDEX "_articles_v_published_locale_idx" ON "_articles_v" USING btree ("published_locale");
  CREATE INDEX "_articles_v_latest_idx" ON "_articles_v" USING btree ("latest");
  CREATE INDEX "_articles_v_autosave_idx" ON "_articles_v" USING btree ("autosave");
  CREATE INDEX "_articles_v_version_version_slug_idx" ON "_articles_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_articles_v_locales_locale_parent_id_unique" ON "_articles_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_articles_v_rels_order_idx" ON "_articles_v_rels" USING btree ("order");
  CREATE INDEX "_articles_v_rels_parent_idx" ON "_articles_v_rels" USING btree ("parent_id");
  CREATE INDEX "_articles_v_rels_path_idx" ON "_articles_v_rels" USING btree ("path");
  CREATE INDEX "_articles_v_rels_media_id_idx" ON "_articles_v_rels" USING btree ("media_id");
  CREATE INDEX "_dossiers_v_parent_idx" ON "_dossiers_v" USING btree ("parent_id");
  CREATE INDEX "_dossiers_v_version_version_category_idx" ON "_dossiers_v" USING btree ("version_category_id");
  CREATE INDEX "_dossiers_v_version_version_author_idx" ON "_dossiers_v" USING btree ("version_author_id");
  CREATE INDEX "_dossiers_v_version_version_featured_image_idx" ON "_dossiers_v" USING btree ("version_featured_image_id");
  CREATE INDEX "_dossiers_v_version_version_meta_image_idx" ON "_dossiers_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_dossiers_v_version_version_updated_at_idx" ON "_dossiers_v" USING btree ("version_updated_at");
  CREATE INDEX "_dossiers_v_version_version_created_at_idx" ON "_dossiers_v" USING btree ("version_created_at");
  CREATE INDEX "_dossiers_v_version_version__status_idx" ON "_dossiers_v" USING btree ("version__status");
  CREATE INDEX "_dossiers_v_created_at_idx" ON "_dossiers_v" USING btree ("created_at");
  CREATE INDEX "_dossiers_v_updated_at_idx" ON "_dossiers_v" USING btree ("updated_at");
  CREATE INDEX "_dossiers_v_snapshot_idx" ON "_dossiers_v" USING btree ("snapshot");
  CREATE INDEX "_dossiers_v_published_locale_idx" ON "_dossiers_v" USING btree ("published_locale");
  CREATE INDEX "_dossiers_v_latest_idx" ON "_dossiers_v" USING btree ("latest");
  CREATE INDEX "_dossiers_v_autosave_idx" ON "_dossiers_v" USING btree ("autosave");
  CREATE INDEX "_dossiers_v_version_version_slug_idx" ON "_dossiers_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_dossiers_v_locales_locale_parent_id_unique" ON "_dossiers_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_dossiers_v_rels_order_idx" ON "_dossiers_v_rels" USING btree ("order");
  CREATE INDEX "_dossiers_v_rels_parent_idx" ON "_dossiers_v_rels" USING btree ("parent_id");
  CREATE INDEX "_dossiers_v_rels_path_idx" ON "_dossiers_v_rels" USING btree ("path");
  CREATE INDEX "_dossiers_v_rels_media_id_idx" ON "_dossiers_v_rels" USING btree ("media_id");
  CREATE INDEX "articles__status_idx" ON "articles" USING btree ("_status");
  CREATE INDEX "dossiers__status_idx" ON "dossiers" USING btree ("_status");
  -- Keep publication state: copy the old custom "status" into Payload's "_status".
  -- The old "status" column is intentionally KEPT (the site deployed before this
  -- migration still reads it). Drop it in a later cleanup migration.
  UPDATE "articles" SET "_status" = "status";
  UPDATE "dossiers" SET "_status" = "status";
  -- Supabase exposes the public schema through its REST API: lock new tables down.
  -- Payload connects as the table owner (BYPASSRLS), so it is not affected.
  ALTER TABLE "_articles_v" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "_articles_v_locales" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "_articles_v_rels" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "_dossiers_v" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "_dossiers_v_locales" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "_dossiers_v_rels" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_articles_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_articles_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_articles_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_dossiers_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_dossiers_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_dossiers_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "_articles_v" CASCADE;
  DROP TABLE "_articles_v_locales" CASCADE;
  DROP TABLE "_articles_v_rels" CASCADE;
  DROP TABLE "_dossiers_v" CASCADE;
  DROP TABLE "_dossiers_v_locales" CASCADE;
  DROP TABLE "_dossiers_v_rels" CASCADE;
  DROP INDEX "articles__status_idx";
  DROP INDEX "dossiers__status_idx";
  ALTER TABLE "articles" ALTER COLUMN "category_id" SET NOT NULL;
  ALTER TABLE "articles" ALTER COLUMN "published_date" SET NOT NULL;
  ALTER TABLE "articles" ALTER COLUMN "author_id" SET NOT NULL;
  ALTER TABLE "articles_locales" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "articles_locales" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "articles_locales" ALTER COLUMN "content" SET NOT NULL;
  ALTER TABLE "dossiers" ALTER COLUMN "category_id" SET NOT NULL;
  ALTER TABLE "dossiers" ALTER COLUMN "published_date" SET NOT NULL;
  ALTER TABLE "dossiers" ALTER COLUMN "author_id" SET NOT NULL;
  ALTER TABLE "dossiers_locales" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "dossiers_locales" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "dossiers_locales" ALTER COLUMN "content" SET NOT NULL;
  UPDATE "articles" SET "status" = COALESCE("_status", 'draft');
  UPDATE "dossiers" SET "status" = COALESCE("_status", 'draft');
  ALTER TABLE "articles" DROP COLUMN "_status";
  ALTER TABLE "dossiers" DROP COLUMN "_status";
  DROP TYPE "public"."enum__articles_v_version_gallery_columns";
  DROP TYPE "public"."enum__articles_v_version_status";
  DROP TYPE "public"."enum__articles_v_published_locale";
  DROP TYPE "public"."enum__dossiers_v_version_gallery_columns";
  DROP TYPE "public"."enum__dossiers_v_version_status";
  DROP TYPE "public"."enum__dossiers_v_published_locale";`)
}
