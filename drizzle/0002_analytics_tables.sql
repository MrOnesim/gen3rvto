-- Analytics tables for traffic tracking
-- 0002_analytics_tables.sql

-- Visitors: unique visitors (anonymized IP hash + UA hash)
CREATE TABLE "visitors" (
	"id" serial PRIMARY KEY NOT NULL,
	"ip_hash" varchar(64) NOT NULL,
	"ua_hash" varchar(64) NOT NULL,
	"country" varchar(2),
	"city" varchar(120),
	"region" varchar(120),
	"timezone" varchar(64),
	"first_seen" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen" timestamp with time zone DEFAULT now() NOT NULL,
	"page_views_count" integer DEFAULT 0 NOT NULL,
	"opted_out" boolean DEFAULT false NOT NULL,
	CONSTRAINT "visitors_ip_ua_unique" UNIQUE("ip_hash","ua_hash")
);

-- Page views: each hit
CREATE TABLE "page_views" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"visitor_id" integer NOT NULL REFERENCES "visitors"("id") ON DELETE CASCADE,
	"session_id" integer REFERENCES "sessions"("id") ON DELETE SET NULL,
	"path" varchar(500) NOT NULL,
	"referrer" varchar(500),
	"utm_source" varchar(100),
	"utm_medium" varchar(100),
	"utm_campaign" varchar(100),
	"utm_content" varchar(100),
	"device_type" varchar(20),
	"browser" varchar(50),
	"os" varchar(50),
	"viewed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"duration_ms" integer
);

-- Sessions: aggregated visit data
CREATE TABLE "sessions" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"visitor_id" integer NOT NULL REFERENCES "visitors"("id") ON DELETE CASCADE,
	"entry_path" varchar(500) NOT NULL,
	"exit_path" varchar(500),
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone,
	"page_views" integer DEFAULT 1 NOT NULL,
	"duration_ms" integer,
	"bounced" boolean DEFAULT false NOT NULL,
	"referrer" varchar(500),
	"utm_source" varchar(100),
	"utm_medium" varchar(100),
	"utm_campaign" varchar(100)
);

-- Indexes for performance
CREATE INDEX "visitors_last_seen_idx" ON "visitors" ("last_seen" DESC);
CREATE INDEX "page_views_visitor_viewed_idx" ON "page_views" ("visitor_id", "viewed_at" DESC);
CREATE INDEX "page_views_viewed_at_idx" ON "page_views" ("viewed_at" DESC);
CREATE INDEX "page_views_path_idx" ON "page_views" ("path");
CREATE INDEX "sessions_visitor_started_idx" ON "sessions" ("visitor_id", "started_at" DESC);
CREATE INDEX "sessions_started_at_idx" ON "sessions" ("started_at" DESC);

-- Admin users (simple email-based auth with magic links)
CREATE TABLE "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(320) NOT NULL UNIQUE,
	"name" varchar(160),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_login" timestamp with time zone
);

-- Magic login tokens
CREATE TABLE "admin_login_tokens" (
	"id" serial PRIMARY KEY NOT NULL,
	"admin_user_id" integer NOT NULL REFERENCES "admin_users"("id") ON DELETE CASCADE,
	"token" varchar(64) NOT NULL UNIQUE,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone
);

-- Consent logs for RGPD compliance
CREATE TABLE "consent_logs" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"visitor_id" integer REFERENCES "visitors"("id") ON DELETE SET NULL,
	"consented" boolean NOT NULL,
	"consent_type" varchar(30) NOT NULL, -- 'analytics', 'newsletter', 'all'
	"ip_hash" varchar(64),
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
