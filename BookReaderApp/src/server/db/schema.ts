/**
 * Database schema (Drizzle). Column names are camelCase here and snake_case in Postgres.
 *
 * Auth tables (`users`, `sessions`, `accounts`, `verifications`) follow the shape
 * Better Auth expects, with its phone-number and admin plugin columns; phase 1
 * wires Better Auth to them. Everything else is the learning domain: contents (articles, book
 * summaries), tracks (paths per category or management style) and learner activity.
 */
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  date,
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
  /** When the user finished the first-run intro; null shows the intro. */
  onboardedAt: timestamp({ withTimezone: true }),
  /** Leaders the user picked as role models (ids from `lib/role-models`); they steer the home screen. */
  roleModels: text()
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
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

/** Content a track (path) can hold. More kinds (audio, quiz) come later. */
export const contentKind = pgEnum("content_kind", ["article", "book_summary"]);
export const contentLevel = pgEnum("content_level", ["intro", "intermediate", "advanced"]);
/** `category` = a management domain (finance, HR…); `style` = a management/leadership style. */
export const trackKind = pgEnum("track_kind", ["category", "style"]);

/** An article or a book summary. Text lives in its ordered sections. */
export const contents = pgTable(
  "contents",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    kind: contentKind().notNull(),
    title: text().notNull(),
    subtitle: text().notNull().default(""),
    /** Book author (summaries) or writer (articles). */
    author: text(),
    excerpt: text().notNull().default(""),
    coverMediaId: uuid().references(() => media.id, { onDelete: "set null" }),
    level: contentLevel().notNull().default("intro"),
    readMinutes: integer().notNull().default(5),
    status: publishStatus().notNull().default("draft"),
    publishedAt: timestamp({ withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index().on(t.kind, t.status, t.publishedAt)],
);

export const contentSections = pgTable(
  "content_sections",
  {
    id: uuid().primaryKey().defaultRandom(),
    contentId: uuid()
      .notNull()
      .references(() => contents.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    title: text().notNull(),
    /** Rich-text document (editor JSON, see `lib/rich-text`). */
    body: jsonb(),
    /** Plain-text projection of `body`, used for search and excerpts. */
    bodyText: text().notNull().default(""),
    imageMediaId: uuid().references(() => media.id, { onDelete: "set null" }),
    imageAlt: text().notNull().default(""),
    imageCaption: text().notNull().default(""),
    audioMediaId: uuid().references(() => media.id, { onDelete: "set null" }),
    audioTitle: text().notNull().default(""),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex().on(t.contentId, t.position)],
);

/** A learning path: a management category or style, with ordered steps. */
export const tracks = pgTable(
  "tracks",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    kind: trackKind().notNull(),
    title: text().notNull(),
    tagline: text().notNull().default(""),
    description: text().notNull().default(""),
    /** Icon key from `lib/track-icons`. */
    icon: text().notNull().default("compass"),
    /** Tone key from `lib/tones`. */
    tone: text().notNull().default("slate"),
    /** Optional photo shown inside the track's card or circle; the icon and tone are the fallback. */
    coverMediaId: uuid().references(() => media.id, { onDelete: "set null" }),
    position: integer().notNull(),
    status: publishStatus().notNull().default("draft"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex().on(t.kind, t.position)],
);

export const trackSteps = pgTable(
  "track_steps",
  {
    id: uuid().primaryKey().defaultRandom(),
    trackId: uuid()
      .notNull()
      .references(() => tracks.id, { onDelete: "cascade" }),
    contentId: uuid()
      .notNull()
      .references(() => contents.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    /** Why this step is here, shown on the path. */
    note: text().notNull().default(""),
  },
  (t) => [
    uniqueIndex().on(t.trackId, t.position),
    uniqueIndex().on(t.trackId, t.contentId),
    index().on(t.contentId),
  ],
);

// ---------------------------------------------------------------------------
// Learner activity
// ---------------------------------------------------------------------------

/** One row per content a user opened. `completedAt` is set when every section is read. */
export const contentProgress = pgTable(
  "content_progress",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    contentId: uuid()
      .notNull()
      .references(() => contents.id, { onDelete: "cascade" }),
    lastSectionId: uuid().references(() => contentSections.id, { onDelete: "set null" }),
    startedAt: createdAt(),
    completedAt: timestamp({ withTimezone: true }),
    updatedAt: updatedAt(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.contentId] }),
    index().on(t.userId, t.updatedAt),
    index().on(t.userId, t.completedAt),
  ],
);

export const sectionProgress = pgTable(
  "section_progress",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sectionId: uuid()
      .notNull()
      .references(() => contentSections.id, { onDelete: "cascade" }),
    /** Denormalized so per-content progress is a single indexed count. */
    contentId: uuid()
      .notNull()
      .references(() => contents.id, { onDelete: "cascade" }),
    completedAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.sectionId] }), index().on(t.userId, t.contentId)],
);

export const bookmarks = pgTable(
  "bookmarks",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    contentId: uuid()
      .notNull()
      .references(() => contents.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.contentId] }), index().on(t.userId, t.createdAt)],
);

/** Time spent in the app, per Tehran calendar day. Feeds the report and the streak. */
export const activityDays = pgTable(
  "activity_days",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    day: date({ mode: "string" }).notNull(),
    seconds: integer().notNull().default(0),
    lastPingAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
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

/**
 * Photos of the role models offered in the intro. The models themselves live in code
 * (`src/lib/role-models.ts`); only an uploaded photo per model id is stored here.
 */
export const roleModelPhotos = pgTable("role_model_photos", {
  roleModelId: text().primaryKey(),
  mediaId: uuid()
    .notNull()
    .references(() => media.id, { onDelete: "cascade" }),
  updatedAt: updatedAt(),
});
