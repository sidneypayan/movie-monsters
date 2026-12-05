import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_articles_gallery_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum_dossiers_gallery_columns" AS ENUM('2', '3', '4');
  CREATE TABLE "articles_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "dossiers_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "media_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "articles_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "dossiers_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "categories_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "books_purchase_links_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "books_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  ALTER TABLE "biography_locales" ALTER COLUMN "_locale" SET DATA TYPE text;
  DROP TYPE "public"."_locales";
  CREATE TYPE "public"."_locales" AS ENUM('fr');
  ALTER TABLE "media_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "articles_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "dossiers_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "categories_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "books_purchase_links_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "books_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "biography_locales" ALTER COLUMN "_locale" SET DATA TYPE "public"."_locales" USING "_locale"::"public"."_locales";
  ALTER TABLE "articles" ADD COLUMN "gallery_columns" "enum_articles_gallery_columns" DEFAULT '3';
  ALTER TABLE "dossiers" ADD COLUMN "gallery_columns" "enum_dossiers_gallery_columns" DEFAULT '3';
  ALTER TABLE "articles_rels" ADD CONSTRAINT "articles_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_rels" ADD CONSTRAINT "articles_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "dossiers_rels" ADD CONSTRAINT "dossiers_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."dossiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "dossiers_rels" ADD CONSTRAINT "dossiers_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "articles_rels_order_idx" ON "articles_rels" USING btree ("order");
  CREATE INDEX "articles_rels_parent_idx" ON "articles_rels" USING btree ("parent_id");
  CREATE INDEX "articles_rels_path_idx" ON "articles_rels" USING btree ("path");
  CREATE INDEX "articles_rels_media_id_idx" ON "articles_rels" USING btree ("media_id");
  CREATE INDEX "dossiers_rels_order_idx" ON "dossiers_rels" USING btree ("order");
  CREATE INDEX "dossiers_rels_parent_idx" ON "dossiers_rels" USING btree ("parent_id");
  CREATE INDEX "dossiers_rels_path_idx" ON "dossiers_rels" USING btree ("path");
  CREATE INDEX "dossiers_rels_media_id_idx" ON "dossiers_rels" USING btree ("media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."_locales" ADD VALUE 'en';
  DROP TABLE "articles_rels" CASCADE;
  DROP TABLE "dossiers_rels" CASCADE;
  ALTER TABLE "articles" DROP COLUMN "gallery_columns";
  ALTER TABLE "dossiers" DROP COLUMN "gallery_columns";
  DROP TYPE "public"."enum_articles_gallery_columns";
  DROP TYPE "public"."enum_dossiers_gallery_columns";`)
}
