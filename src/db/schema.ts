import { pgTable, serial, bigserial, text, timestamp, varchar, boolean, integer } from "drizzle-orm/pg-core";

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  locale: varchar("locale", { length: 5 }).notNull().default("fr"),
  confirmationToken: varchar("confirmation_token", { length: 64 }),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  consentAt: timestamp("consent_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const inquiries = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 30 }).notNull().default("booking"),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  organization: varchar("organization", { length: 200 }),
  eventDate: varchar("event_date", { length: 40 }),
  city: varchar("city", { length: 120 }),
  message: text("message").notNull(),
  status: varchar("status", { length: 30 }).notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Analytics tables
export const visitors = pgTable("visitors", {
  id: serial("id").primaryKey(),
  ipHash: varchar("ip_hash", { length: 64 }).notNull(),
  uaHash: varchar("ua_hash", { length: 64 }).notNull(),
  country: varchar("country", { length: 2 }),
  city: varchar("city", { length: 120 }),
  region: varchar("region", { length: 120 }),
  timezone: varchar("timezone", { length: 64 }),
  firstSeen: timestamp("first_seen", { withTimezone: true }).notNull().defaultNow(),
  lastSeen: timestamp("last_seen", { withTimezone: true }).notNull().defaultNow(),
  pageViewsCount: integer("page_views_count").notNull().default(0),
  optedOut: boolean("opted_out").notNull().default(false),
});

export const sessions = pgTable("sessions", {
  id: bigserial("id", { mode: "bigint" }).primaryKey(),
  visitorId: integer("visitor_id").notNull().references(() => visitors.id, { onDelete: "cascade" }),
  entryPath: varchar("entry_path", { length: 500 }).notNull(),
  exitPath: varchar("exit_path", { length: 500 }),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
  pageViews: integer("page_views").notNull().default(1),
  durationMs: integer("duration_ms"),
  bounced: boolean("bounced").notNull().default(false),
  referrer: varchar("referrer", { length: 500 }),
  utmSource: varchar("utm_source", { length: 100 }),
  utmMedium: varchar("utm_medium", { length: 100 }),
  utmCampaign: varchar("utm_campaign", { length: 100 }),
});

export const pageViews = pgTable("page_views", {
  id: bigserial("id", { mode: "bigint" }).primaryKey(),
  visitorId: integer("visitor_id").notNull().references(() => visitors.id, { onDelete: "cascade" }),
  sessionId: integer("session_id").references(() => sessions.id, { onDelete: "set null" }),
  path: varchar("path", { length: 500 }).notNull(),
  referrer: varchar("referrer", { length: 500 }),
  utmSource: varchar("utm_source", { length: 100 }),
  utmMedium: varchar("utm_medium", { length: 100 }),
  utmCampaign: varchar("utm_campaign", { length: 100 }),
  utmContent: varchar("utm_content", { length: 100 }),
  deviceType: varchar("device_type", { length: 20 }),
  browser: varchar("browser", { length: 50 }),
  os: varchar("os", { length: 50 }),
  viewedAt: timestamp("viewed_at", { withTimezone: true }).notNull().defaultNow(),
  durationMs: integer("duration_ms"),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: varchar("name", { length: 160 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastLogin: timestamp("last_login", { withTimezone: true }),
});

export const adminLoginTokens = pgTable("admin_login_tokens", {
  id: serial("id").primaryKey(),
  adminUserId: integer("admin_user_id").notNull().references(() => adminUsers.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 64 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
});

export const consentLogs = pgTable("consent_logs", {
  id: bigserial("id", { mode: "bigint" }).primaryKey(),
  visitorId: integer("visitor_id").references(() => visitors.id, { onDelete: "set null" }),
  consented: boolean("consented").notNull(),
  consentType: varchar("consent_type", { length: 30 }).notNull(),
  ipHash: varchar("ip_hash", { length: 64 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
