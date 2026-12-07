/**
 * Database schema (Drizzle). Column names are camelCase here and snake_case in Postgres.
 *
 * Auth tables (`users`, `sessions`, `accounts`, `verifications`) follow the shape
 * Better Auth expects, with its phone-number and admin plugin columns; phase 1
 * wires Better Auth to them. Everything else is the reading domain.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  bigint,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const userRole = pgEnum("user_role", ["user", "admin"]);

export const users = pgTable("users", {
  id: text().primaryKey(),
  name: text().notNull(),
  /** Better Auth requires an email; phone-only users get a generated placeholder. */
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  /** Normalized Iranian mobile, always `09xxxxxxxxx`. */
  phoneNumber: text().unique(),
  phoneNumberVerified: boolean().notNull().default(false),
  role: userRole().notNull().default("user"),
  /** Deactivated users cannot sign in and lose their sessions. */
  banned: boolean().notNull().default(false),
  banReason: text(),
  banExpires: timestamp({ withTimezone: true }),
  /** False until the user has chosen a name after their first OTP sign-in. */
  profileCompleted: boolean().notNull().default(false),
  /**
   * True for accounts made by the simple sign-up (password, no SMS). The number is not proven
   * to belong to the user, so a later SMS verification by the real owner revokes that password.
   */
  unverifiedSignup: boolean().notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text().primaryKey(),
    token: text().notNull().unique(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    ipAddress: text(),
    userAgent: text(),
    impersonatedBy: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index().on(t.userId)],
);

export const accounts = pgTable(
  "accounts",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    /** Password hash for the `credential` provider. */
    password: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index().on(t.userId)],
);

/** One-time codes (OTP) and other short-lived verification values. */
export const verifications = pgTable(
  "verifications",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index().on(t.identifier)],
);

/** Auth rate-limit counters, shared by every server instance. */
export const rateLimits = pgTable("rate_limits", {
  id: text().primaryKey(),
  key: text().notNull().unique(),
  count: integer().notNull(),
  lastRequest: bigint({ mode: "number" }).notNull(),
});

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

export const publishStatus = pgEnum("publish_status", ["draft", "published"]);
export const mediaKind = pgEnum("media_kind", ["image", "audio"]);

export const media = pgTable(
  "media",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** Key inside the storage driver (local disk path or S3 object key). Never user-controlled. */
    storageKey: text().notNull().unique(),
    kind: mediaKind().notNull(),
    mimeType: text().notNull(),
    sizeBytes: bigint({ mode: "number" }).notNull(),
    originalName: text(),
    /** Audio length in seconds, when known. */
    durationSec: integer(),
    width: integer(),
    height: integer(),
    uploadedBy: text().references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.kind, t.createdAt)],
);

export const books = pgTable(
  "books",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    title: text().notNull(),
    description: text().notNull().default(""),
    coverMediaId: uuid().references(() => media.id, { onDelete: "set null" }),
    /** Reading order. Book N unlocks when every published section of book N-1 is completed. */
    position: integer().notNull(),
    status: publishStatus().notNull().default("draft"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex().on(t.position)],
);

export const sections = pgTable(
  "sections",
  {
    id: uuid().primaryKey().defaultRandom(),
    bookId: uuid()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    title: text().notNull(),
    /** Rich-text document (editor JSON). Null when the section is image/audio only. */
    body: jsonb(),
    /** Plain-text projection of `body`, used for search and excerpts. */
    bodyText: text().notNull().default(""),
    imageMediaId: uuid().references(() => media.id, { onDelete: "set null" }),
    imageAlt: text().notNull().default(""),
    imageCaption: text().notNull().default(""),
    audioMediaId: uuid().references(() => media.id, { onDelete: "set null" }),
    audioTitle: text().notNull().default(""),
    status: publishStatus().notNull().default("draft"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex().on(t.bookId, t.position), index().on(t.bookId, t.status)],
);

// ---------------------------------------------------------------------------
// Reader activity
// ---------------------------------------------------------------------------

export const sectionProgress = pgTable(
  "section_progress",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sectionId: uuid()
      .notNull()
      .references(() => sections.id, { onDelete: "cascade" }),
    /** Denormalized so per-book progress is a single indexed count. */
    bookId: uuid()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    completedAt: timestamp({ withTimezone: true }),
    /** Where the listener stopped, to resume audio. */
    audioPositionSec: integer().notNull().default(0),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.sectionId] }), index().on(t.userId, t.bookId)],
);

export const sectionLikes = pgTable(
  "section_likes",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sectionId: uuid()
      .notNull()
      .references(() => sections.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.sectionId] }), index().on(t.sectionId)],
);

/** Last section a user opened in each book, for "continue reading". */
export const readingState = pgTable(
  "reading_state",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    bookId: uuid()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    lastSectionId: uuid()
      .notNull()
      .references(() => sections.id, { onDelete: "cascade" }),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.bookId] }), index().on(t.userId, t.updatedAt)],
);

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid().primaryKey().defaultRandom(),
    actorId: text().references(() => users.id, { onDelete: "set null" }),
    /** e.g. `book.create`, `section.reorder`, `user.ban`. */
    action: text().notNull(),
    entityType: text().notNull(),
    entityId: text(),
    meta: jsonb()
      .notNull()
      .default(sql`'{}'::jsonb`),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.createdAt), index().on(t.entityType, t.entityId)],
);
