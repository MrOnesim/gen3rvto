ALTER TABLE "newsletter_subscribers" ADD COLUMN "confirmation_token" varchar(64);--> statement-breakpoint
ALTER TABLE "newsletter_subscribers" ADD COLUMN "confirmed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "newsletter_subscribers" ADD COLUMN "consent_at" timestamp with time zone DEFAULT now() NOT NULL;