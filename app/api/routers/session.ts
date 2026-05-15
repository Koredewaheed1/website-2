import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { analysisSessions } from "@db/schema";
import { desc, eq } from "drizzle-orm";

export const sessionRouter = createRouter({
  create: publicQuery
    .input(
      z.object({
        name: z.string().min(1).max(128),
        predictions: z.array(z.number()),
        filters: z.object({
          scenario: z.string().optional(),
          model: z.string().optional(),
          corpus: z.string().optional(),
        }).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      await db.insert(analysisSessions).values({
        userId: 0,
        name: input.name,
        predictions: input.predictions,
        scenarioFilter: input.filters?.scenario || null,
        modelFilter: input.filters?.model || null,
        corpusFilter: input.filters?.corpus || null,
      });

      const [session] = await db
        .select()
        .from(analysisSessions)
        .where(eq(analysisSessions.userId, 0))
        .orderBy(desc(analysisSessions.createdAt))
        .limit(1);

      return { id: session.id, ...input };
    }),

  list: publicQuery
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();

      const limit = input?.limit || 20;
      const offset = input?.offset || 0;

      const items = await db
        .select()
        .from(analysisSessions)
        .where(eq(analysisSessions.userId, 0))
        .orderBy(desc(analysisSessions.createdAt))
        .limit(limit)
        .offset(offset);

      return { items, total: items.length };
    }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();

      const [session] = await db
        .select()
        .from(analysisSessions)
        .where(eq(analysisSessions.id, input.id));

      return session || null;
    }),

  update: publicQuery
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        predictions: z.array(z.number()).optional(),
        filters: z.object({
          scenario: z.string().optional(),
          model: z.string().optional(),
          corpus: z.string().optional(),
        }).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      const updateData: Record<string, unknown> = { updatedAt: new Date() };
      if (input.name) updateData.name = input.name;
      if (input.predictions) updateData.predictions = input.predictions;
      if (input.filters?.scenario !== undefined) updateData.scenarioFilter = input.filters.scenario;
      if (input.filters?.model !== undefined) updateData.modelFilter = input.filters.model;
      if (input.filters?.corpus !== undefined) updateData.corpusFilter = input.filters.corpus;

      await db
        .update(analysisSessions)
        .set(updateData)
        .where(eq(analysisSessions.id, input.id));

      return { success: true };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();

      await db
        .delete(analysisSessions)
        .where(eq(analysisSessions.id, input.id));
      return { success: true };
    }),
});
