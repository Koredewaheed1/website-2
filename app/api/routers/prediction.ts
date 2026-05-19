import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { predictions, batchJobs } from "@db/schema";
import { desc, eq, and, sql } from "drizzle-orm";

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://ideal-encouragement.railway.internal:8000";

interface MLResult {
  classification: string;
  confidence: number;
  model_name: string;
  inference_ms: number;
  explanation?: string;
  f1_score?: number;
  perturbed_text?: string;
  input_tokens?: number;
  scenario: string;
}

export const predictionRouter = createRouter({
  predict: publicQuery
    .input(
      z.object({
        emailText: z.string().min(1).max(10000),
        scenario: z.enum([
          "supervised",
          "zero_shot",
          "few_shot",
          "cot",
          "cross_corpus",
          "adversarial",
        ]),
        modelType: z.enum(["encoder", "decoder"]).default("encoder"),
        modelName: z.string().optional(),
        parameters: z.record(z.string(), z.any()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const startTime = Date.now();

      // FIX: Manually map CamelCase to snake_case for Python
      const response = await fetch(`${ML_SERVICE_URL}/predict/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email_text: input.emailText,
          scenario: input.scenario,
          model_type: input.modelType,
          model_name: input.modelName,
          parameters: input.parameters || {},
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`ML service error (${response.status}): ${errorText}`);
      }

      const result = (await response.json()) as MLResult;

      // RESTORED: Save to database so your History/Analytics work
      try {
        const db = getDb();
        await db.insert(predictions).values({
          userId: ctx.user?.id || null,
          emailText: input.emailText,
          scenario: input.scenario,
          modelType: input.modelType,
          modelName: result.model_name,
          classification: result.classification,
          confidence: result.confidence.toString(),
          f1Score: result.f1_score?.toString() || null,
          explanation: result.explanation || null,
          perturbationType: input.parameters?.perturbation || null,
          perturbedText: result.perturbed_text || null,
          inputTokens: result.input_tokens || null,
          inferenceMs: result.inference_ms || Date.now() - startTime,
          corpus: input.parameters?.target_corpus || input.parameters?.source_corpus || null,
        });
      } catch (dbError) {
        console.error("Failed to save prediction to DB:", dbError);
        // We still return the result to the user even if DB save fails
      }

      return result;
    }),

  predictBatch: publicQuery
    .input(
      z.object({
        name: z.string().min(1).max(128),
        emails: z.array(z.string().min(1)).min(1).max(100),
        scenario: z.enum([
          "supervised",
          "zero_shot",
          "few_shot",
          "cot",
          "cross_corpus",
          "adversarial",
        ]),
        modelType: z.enum(["encoder", "decoder"]).default("encoder"),
        modelName: z.string().optional(),
        parameters: z.record(z.string(), z.any()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      await db.insert(batchJobs).values({
        userId: ctx.user?.id || null,
        name: input.name,
        scenario: input.scenario,
        modelType: input.modelType,
        modelName: input.modelName || "distilbert-base-uncased",
        status: "running",
        totalItems: input.emails.length,
        processedItems: 0,
      });

      const [job] = await db
        .select()
        .from(batchJobs)
        .orderBy(desc(batchJobs.createdAt))
        .limit(1);

      const jobId = job.id;

      // FIX: Manually map CamelCase to snake_case for Python
      const response = await fetch(`${ML_SERVICE_URL}/predict/batch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emails: input.emails,
          scenario: input.scenario,
          model_type: input.modelType,
          model_name: input.modelName,
          parameters: input.parameters || {},
        }),
      });

      if (!response.ok) {
        await db
          .update(batchJobs)
          .set({ status: "failed" })
          .where(eq(batchJobs.id, jobId));
        throw new Error(`ML service error: ${response.statusText}`);
      }

      const result = (await response.json()) as {
        predictions: MLResult[];
        summary: {
          total: number;
          avg_confidence: number;
          phishing_count: number;
          legitimate_count: number;
        };
      };

      await db
        .update(batchJobs)
        .set({
          status: "completed",
          processedItems: result.summary.total,
          resultsJson: result.predictions,
          avgConfidence: result.summary.avg_confidence.toString(),
          phishingCount: result.summary.phishing_count,
          legitimateCount: result.summary.legitimate_count,
          completedAt: new Date(),
        })
        .where(eq(batchJobs.id, jobId));

      return { jobId, status: "completed", totalItems: result.summary.total };
    }),

  getBatchStatus: publicQuery
    .input(z.object({ jobId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [job] = await db
        .select()
        .from(batchJobs)
        .where(eq(batchJobs.id, input.jobId));
      return job || null;
    }),

  getBatchResults: publicQuery
    .input(z.object({ jobId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [job] = await db
        .select()
        .from(batchJobs)
        .where(eq(batchJobs.id, input.jobId));

      if (!job) return null;

      return {
        job,
        predictions: (job.resultsJson || []) as MLResult[],
        summary: {
          total: job.totalItems,
          phishingCount: job.phishingCount,
          legitimateCount: job.legitimateCount,
          avgConfidence: job.avgConfidence,
        },
      };
    }),

  list: publicQuery
    .input(
      z
        .object({
          limit: z.number().min(1).max(100).default(20),
          offset: z.number().min(0).default(0),
          scenario: z.string().optional(),
          modelType: z.string().optional(),
        })
        .optional()
    )
    .query(async ({ input, ctx }) => {
      const db = getDb();
      const limit = input?.limit || 20;
      const offset = input?.offset || 0;
      const userId = ctx.user?.id;

      const conditions = [];
      if (userId) {
        conditions.push(eq(predictions.userId, userId));
      }
      if (input?.scenario) {
        conditions.push(eq(predictions.scenario, input.scenario));
      }
      if (input?.modelType) {
        conditions.push(eq(predictions.modelType, input.modelType));
      }

      const where =
        conditions.length > 0 ? and(...conditions) : undefined;

      const items = await db
        .select()
        .from(predictions)
        .where(where)
        .orderBy(desc(predictions.createdAt))
        .limit(limit)
        .offset(offset);

      const [countResult] = await db
        .select({ count: sql<number>`count(*)` })
        .from(predictions)
        .where(where);

      return {
        items,
        total: countResult?.count || 0,
      };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(predictions).where(eq(predictions.id, input.id));
      return { success: true };
    }),
});