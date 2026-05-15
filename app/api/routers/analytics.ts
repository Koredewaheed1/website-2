import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { predictions } from "@db/schema";
import { desc, eq, sql, gte } from "drizzle-orm";

export const analyticsRouter = createRouter({
  overview: publicQuery.query(async ({ ctx }) => {
    const db = getDb();
    const userId = ctx.user?.id;

    const userFilter = userId ? eq(predictions.userId, userId) : undefined;

    const [totalResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(predictions)
      .where(userFilter);

    const [avgConfResult] = await db
      .select({ avg: sql<string>`avg(${predictions.confidence})` })
      .from(predictions)
      .where(userFilter);

    const phishingFilter = userId
      ? sql`${predictions.userId} = ${userId} AND ${predictions.classification} = 'phishing'`
      : sql`${predictions.classification} = 'phishing'`;

    const [phishingResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(predictions)
      .where(phishingFilter);

    const [avgMsResult] = await db
      .select({ avg: sql<string>`avg(${predictions.inferenceMs})` })
      .from(predictions)
      .where(userFilter);

    const recent = await db
      .select()
      .from(predictions)
      .where(userFilter)
      .orderBy(desc(predictions.createdAt))
      .limit(10);

    const [topScenarioResult] = await db
      .select({
        scenario: predictions.scenario,
        count: sql<number>`count(*)`,
      })
      .from(predictions)
      .where(userFilter)
      .groupBy(predictions.scenario)
      .orderBy(sql`count(*) DESC`)
      .limit(1);

    const total = totalResult?.count || 0;

    return {
      totalPredictions: total,
      avgConfidence: avgConfResult?.avg ? parseFloat(avgConfResult.avg) : 0,
      phishingRate: total > 0 ? (phishingResult?.count || 0) / total : 0,
      avgInferenceMs: avgMsResult?.avg ? parseFloat(avgMsResult.avg) : 0,
      topScenario: topScenarioResult?.scenario || "none",
      recentActivity: recent,
    };
  }),

  byScenario: publicQuery
    .input(
      z.object({ period: z.enum(["7d", "30d", "all"]).default("all") }).optional()
    )
    .query(async ({ input, ctx }) => {
      const db = getDb();
      const userId = ctx.user?.id;

      const conditions: (ReturnType<typeof eq> | ReturnType<typeof gte>)[] = [];
      if (userId) conditions.push(eq(predictions.userId, userId));
      if (input?.period === "7d") {
        conditions.push(gte(predictions.createdAt, sql`DATE_SUB(NOW(), INTERVAL 7 DAY)`));
      } else if (input?.period === "30d") {
        conditions.push(gte(predictions.createdAt, sql`DATE_SUB(NOW(), INTERVAL 30 DAY)`));
      }

      const results = await db
        .select({
          scenario: predictions.scenario,
          avgConfidence: sql<string>`avg(${predictions.confidence})`,
          avgF1: sql<string>`avg(${predictions.f1Score})`,
          count: sql<number>`count(*)`,
        })
        .from(predictions)
        .where(conditions.length > 0 ? sql.join(conditions, sql` AND `) : undefined)
        .groupBy(predictions.scenario);

      return results.map((r: { scenario: string; avgConfidence: string | null; avgF1: string | null; count: number }) => ({
        scenario: r.scenario,
        avgConfidence: r.avgConfidence ? parseFloat(r.avgConfidence) : 0,
        avgF1: r.avgF1 ? parseFloat(r.avgF1) : 0,
        count: r.count,
      }));
    }),

  byModel: publicQuery
    .input(
      z.object({ period: z.enum(["7d", "30d", "all"]).default("all") }).optional()
    )
    .query(async ({ input, ctx }) => {
      const db = getDb();
      const userId = ctx.user?.id;

      const conditions: (ReturnType<typeof eq> | ReturnType<typeof gte>)[] = [];
      if (userId) conditions.push(eq(predictions.userId, userId));
      if (input?.period === "7d") {
        conditions.push(gte(predictions.createdAt, sql`DATE_SUB(NOW(), INTERVAL 7 DAY)`));
      } else if (input?.period === "30d") {
        conditions.push(gte(predictions.createdAt, sql`DATE_SUB(NOW(), INTERVAL 30 DAY)`));
      }

      const results = await db
        .select({
          modelName: predictions.modelName,
          avgF1: sql<string>`avg(${predictions.f1Score})`,
          avgInferenceMs: sql<string>`avg(${predictions.inferenceMs})`,
          count: sql<number>`count(*)`,
        })
        .from(predictions)
        .where(conditions.length > 0 ? sql.join(conditions, sql` AND `) : undefined)
        .groupBy(predictions.modelName);

      return results.map((r: { modelName: string; avgF1: string | null; avgInferenceMs: string | null; count: number }) => ({
        modelName: r.modelName,
        avgF1: r.avgF1 ? parseFloat(r.avgF1) : 0,
        avgInferenceMs: r.avgInferenceMs ? parseFloat(r.avgInferenceMs) : 0,
        count: r.count,
      }));
    }),

  adversarial: publicQuery.query(() => {
    return [
      { perturbationType: "synonym", cleanF1: 0.9721, adversarialF1: 0.9467, drop: -0.0254 },
      { perturbationType: "homoglyph", cleanF1: 0.9721, adversarialF1: 0.9382, drop: -0.0339 },
      { perturbationType: "whitespace", cleanF1: 0.9721, adversarialF1: 0.9584, drop: -0.0137 },
      { perturbationType: "char_noise", cleanF1: 0.9721, adversarialF1: 0.9512, drop: -0.0209 },
    ];
  }),
});
