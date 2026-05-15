import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { savedScenarios } from "@db/schema";
import { desc, eq } from "drizzle-orm";

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";

export const scenarioRouter = createRouter({
  listScenarios: publicQuery.query(async () => {
    try {
      const response = await fetch(`${ML_SERVICE_URL}/scenarios`);
      if (!response.ok) throw new Error("ML service unavailable");
      return response.json();
    } catch {
      return {
        scenarios: [
          { id: "supervised", name: "S1: Supervised Fine-Tuning", description: "Full labeled dataset training. Encoders dominate with F1 > 0.97." },
          { id: "zero_shot", name: "S2: Zero-Shot Classification", description: "No labeled training data. Decoder LLMs achieve F1=0.61 vs near-zero for encoders." },
          { id: "few_shot", name: "S3: Few-Shot In-Context Learning", description: "k examples in prompt without weight updates. Decoder achieves F1=0.87 at k=20." },
          { id: "cot", name: "S4: Chain-of-Thought Fine-Tuning", description: "Explanation-augmented training with rationale generation." },
          { id: "cross_corpus", name: "S5: Cross-Corpus Domain Generalisation", description: "Train on one corpus, test on another. Decoder shows 2.7-3.1pp F1 advantage." },
          { id: "adversarial", name: "S6: Adversarial Robustness", description: "Test resistance to 4 email obfuscation techniques." },
        ],
      };
    }
  }),

  save: publicQuery
    .input(
      z.object({
        name: z.string().min(1).max(128),
        scenario: z.string(),
        modelType: z.string(),
        modelName: z.string(),
        emailText: z.string(),
        parameters: z.record(z.string(), z.any()).optional(),
        resultJson: z.record(z.string(), z.any()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      await db.insert(savedScenarios).values({
        userId: 0,
        name: input.name,
        scenario: input.scenario,
        modelType: input.modelType,
        modelName: input.modelName,
        emailText: input.emailText,
        parameters: input.parameters || null,
        resultJson: input.resultJson || null,
      });

      const [saved] = await db
        .select()
        .from(savedScenarios)
        .where(eq(savedScenarios.userId, 0))
        .orderBy(desc(savedScenarios.createdAt))
        .limit(1);

      return { id: saved.id, ...input };
    }),

  list: publicQuery
    .input(
      z
        .object({
          limit: z.number().min(1).max(100).default(20),
          offset: z.number().min(0).default(0),
        })
        .optional()
    )
    .query(async ({ input }) => {
      const db = getDb();

      const limit = input?.limit || 20;
      const offset = input?.offset || 0;

      const items = await db
        .select()
        .from(savedScenarios)
        .where(eq(savedScenarios.userId, 0))
        .orderBy(desc(savedScenarios.createdAt))
        .limit(limit)
        .offset(offset);

      return { items, total: items.length };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();

      await db
        .delete(savedScenarios)
        .where(eq(savedScenarios.id, input.id));
      return { success: true };
    }),
});
