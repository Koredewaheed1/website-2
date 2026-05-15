import { authRouter } from "./auth-router";
import { predictionRouter } from "./routers/prediction";
import { scenarioRouter } from "./routers/scenario";
import { analyticsRouter } from "./routers/analytics";
import { sessionRouter } from "./routers/session";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  prediction: predictionRouter,
  scenario: scenarioRouter,
  analytics: analyticsRouter,
  session: sessionRouter,
});

export type AppRouter = typeof appRouter;
