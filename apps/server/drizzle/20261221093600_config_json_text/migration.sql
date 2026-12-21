ALTER TABLE "config" ALTER COLUMN "auth" SET DATA TYPE text USING "auth"::text;--> statement-breakpoint
ALTER TABLE "config" ALTER COLUMN "mail" SET DATA TYPE text USING "mail"::text;--> statement-breakpoint
ALTER TABLE "config" ALTER COLUMN "file" SET DATA TYPE text USING "file"::text;