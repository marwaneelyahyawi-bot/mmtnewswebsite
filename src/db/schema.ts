import { sql } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgTable, primaryKey, real, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().default(sql`gen_random_uuid()`);
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("user"), // user | admin
  createdAt: createdAt(),
});

export const sessions = pgTable("sessions", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(), // sha-256 of the cookie token; the raw token is never stored
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
});

export const subscriptions = pgTable("subscriptions", {
  id: id(),
  userId: uuid("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  plan: text("plan").notNull().default("free"), // free | pro | premium
  status: text("status").notNull().default("active"), // active | trialing | past_due | cancelled | expired
  provider: text("provider").notNull().default("none"),
  providerCustomerId: text("provider_customer_id"),
  providerSubscriptionId: text("provider_subscription_id"),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const paymentEvents = pgTable("payment_events", {
  id: text("id").primaryKey(), // provider event id → webhook idempotency
  provider: text("provider").notNull(),
  type: text("type").notNull(),
  createdAt: createdAt(),
});

export const usageCounters = pgTable(
  "usage_counters",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    day: text("day").notNull(), // YYYY-MM-DD (UTC)
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.userId, t.key, t.day] })]
);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull().default(0),
});

export const userPrefs = pgTable("user_prefs", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  locale: text("locale").notNull().default("en"),
  theme: text("theme").notNull().default("dark"),
  watched: jsonb("watched").$type<string[]>().notNull().default([]),
});

export const alerts = pgTable("alerts", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // event_reminder | bias_change
  marketSlug: text("market_slug"),
  indicatorId: text("indicator_id"),
  leadMinutes: integer("lead_minutes").notNull().default(30),
  active: boolean("active").notNull().default(true),
  lastTriggeredKey: text("last_triggered_key"),
  createdAt: createdAt(),
});

export const notifications = pgTable("notifications", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const dashboards = pgTable("dashboards", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  widgets: jsonb("widgets").$type<{ type: string; ref?: string }[]>().notNull().default([]),
  createdAt: createdAt(),
});

export const apiKeys = pgTable("api_keys", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  prefix: text("prefix").notNull(),
  keyHash: text("key_hash").notNull().unique(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const kbDocuments = pgTable("kb_documents", {
  id: id(),
  title: text("title").notNull(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  language: text("language").notNull().default("en"),
  chunkCount: integer("chunk_count").notNull().default(0),
  uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

// NOTE: pgvector is not installed in this environment, so embeddings are stored as real[] and ranked
// with cosine similarity in application code. To move to pgvector: CREATE EXTENSION vector, change the
// column to vector(N) and replace `retrieve()` in src/ai/kb.ts with `ORDER BY embedding <=> $1` (see MAINTENANCE.md).
export const kbChunks = pgTable(
  "kb_chunks",
  {
    id: id(),
    documentId: uuid("document_id").notNull().references(() => kbDocuments.id, { onDelete: "cascade" }),
    ordinal: integer("ordinal").notNull(),
    content: text("content").notNull(),
    embedding: real("embedding").array().notNull(),
    embeddingModel: text("embedding_model").notNull(),
  },
  (t) => [index("kb_chunks_doc_idx").on(t.documentId)]
);

// Pasted/imported content for the data slots (analysis, sentiment, reports...). See DATA_SLOTS.md.
export const contents = pgTable(
  "contents",
  {
    id: id(),
    kind: text("kind").notNull(),
    key: text("key").notNull(),
    locale: text("locale").notNull().default("en"),
    payload: jsonb("payload").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("contents_unique").on(t.kind, t.key, t.locale)]
);

export const aiMessages = pgTable(
  "ai_messages",
  {
    id: id(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    role: text("role").notNull(), // user | assistant
    content: text("content").notNull(),
    sources: jsonb("sources").$type<{ title: string; ref: string }[]>().notNull().default([]),
    createdAt: createdAt(),
  },
  (t) => [index("ai_messages_user_idx").on(t.userId, t.createdAt)]
);
