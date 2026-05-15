import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  decimal,
  int,
  json,
  bigint,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Predictions table - stores all prediction results
export const predictions = mysqlTable("predictions", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  emailText: text("emailText").notNull(),
  scenario: varchar("scenario", { length: 32 }).notNull(),
  modelType: varchar("modelType", { length: 32 }).notNull(),
  modelName: varchar("modelName", { length: 64 }).notNull(),
  classification: varchar("classification", { length: 16 }).notNull(),
  confidence: decimal("confidence", { precision: 5, scale: 4 }).notNull(),
  f1Score: decimal("f1Score", { precision: 5, scale: 4 }),
  explanation: text("explanation"),
  perturbationType: varchar("perturbationType", { length: 32 }),
  perturbedText: text("perturbedText"),
  inputTokens: int("inputTokens"),
  inferenceMs: int("inferenceMs"),
  corpus: varchar("corpus", { length: 32 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Prediction = typeof predictions.$inferSelect;
export type InsertPrediction = typeof predictions.$inferInsert;

// Batch jobs table
export const batchJobs = mysqlTable("batch_jobs", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  name: varchar("name", { length: 128 }).notNull(),
  scenario: varchar("scenario", { length: 32 }).notNull(),
  modelType: varchar("modelType", { length: 32 }).notNull(),
  modelName: varchar("modelName", { length: 64 }).notNull(),
  status: varchar("status", { length: 16 }).notNull().default("pending"),
  totalItems: int("totalItems").notNull().default(0),
  processedItems: int("processedItems").notNull().default(0),
  resultsJson: json("resultsJson"),
  avgConfidence: decimal("avgConfidence", { precision: 5, scale: 4 }),
  avgF1Score: decimal("avgF1Score", { precision: 5, scale: 4 }),
  phishingCount: int("phishingCount").default(0),
  legitimateCount: int("legitimateCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type BatchJob = typeof batchJobs.$inferSelect;
export type InsertBatchJob = typeof batchJobs.$inferInsert;

// Saved scenarios table
export const savedScenarios = mysqlTable("saved_scenarios", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 128 }).notNull(),
  scenario: varchar("scenario", { length: 32 }).notNull(),
  modelType: varchar("modelType", { length: 32 }).notNull(),
  modelName: varchar("modelName", { length: 64 }).notNull(),
  emailText: text("emailText").notNull(),
  parameters: json("parameters"),
  resultJson: json("resultJson"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SavedScenario = typeof savedScenarios.$inferSelect;
export type InsertSavedScenario = typeof savedScenarios.$inferInsert;

// Analysis sessions table
export const analysisSessions = mysqlTable("analysis_sessions", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  name: varchar("name", { length: 128 }).notNull(),
  predictions: json("predictions").notNull(),
  scenarioFilter: varchar("scenarioFilter", { length: 32 }),
  modelFilter: varchar("modelFilter", { length: 32 }),
  corpusFilter: varchar("corpusFilter", { length: 32 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type AnalysisSession = typeof analysisSessions.$inferSelect;
export type InsertAnalysisSession = typeof analysisSessions.$inferInsert;
