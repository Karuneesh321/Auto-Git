import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { isAllowedOrigin } from "./config/cors.js";
import { env } from "./config/env.js";
import { captureRawBody } from "./middleware/rawBody.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { authRouter } from "./routes/auth.routes.js";
import { eventRouter } from "./routes/event.routes.js";
import { repositoryRouter } from "./routes/repository.routes.js";
import { ruleRouter } from "./routes/rule.routes.js";
import { settingsRouter } from "./routes/settings.routes.js";
import { statsRouter } from "./routes/stats.routes.js";
import { webhookRouter } from "./routes/webhook.routes.js";

export const createApp = () => {
  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(compression());
  app.use(cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) return callback(null, true);
      return callback(new Error(`CORS origin not allowed: ${origin}`));
    },
    credentials: true
  }));
  app.use(rateLimit({ windowMs: 60_000, limit: 120 }));
  app.use(express.json({ verify: captureRawBody, limit: "2mb" }));

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/auth", authRouter);
  app.use("/repositories", repositoryRouter);
  app.use("/webhooks", webhookRouter);
  app.use("/events", eventRouter);
  app.use("/rules", ruleRouter);
  app.use("/settings", settingsRouter);
  app.use("/stats", statsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
