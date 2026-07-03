import crypto from "node:crypto";
import { Router } from "express";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { logger } from "../config/logger.js";
import { emitToUser } from "../config/socket.js";
import { timingSafeEqual } from "../utils/crypto.js";
import { RuleEngineService } from "../services/rule-engine.service.js";

export const webhookRouter = Router();

const signatureFor = (body: Buffer) => {
  const hmac = crypto.createHmac("sha256", env.GITHUB_WEBHOOK_SECRET);
  hmac.update(body);
  return `sha256=${hmac.digest("hex")}`;
};

webhookRouter.post("/github", async (req, res) => {
  const signature = req.header("x-hub-signature-256");
  const deliveryId = req.header("x-github-delivery");
  const eventType = req.header("x-github-event");

  if (!signature || !deliveryId || !eventType || !req.rawBody) {
    return res.status(400).json({ message: "Missing webhook headers" });
  }

  if (!timingSafeEqual(signature, signatureFor(req.rawBody))) {
    return res.status(401).json({ message: "Invalid webhook signature" });
  }

  const existing = await prisma.event.findUnique({ where: { deliveryId } });
  if (existing) return res.status(202).json({ message: "Duplicate delivery ignored" });

  const payload = req.body;
  const repoId = String(payload.repository?.id ?? "");
  const repository = await prisma.repository.findUnique({ where: { repoId }, include: { user: true } });
  if (!repository) {
    logger.warn("Webhook received for unknown repository", { repoId, deliveryId });
    return res.status(202).json({ message: "Repository not connected" });
  }

  const event = await prisma.event.create({
    data: {
      deliveryId,
      repositoryId: repository.id,
      eventType,
      payload: { ...payload, __eventType: eventType }
    }
  });

  emitToUser(repository.userId, "event:received", { event });
  new RuleEngineService().process(event, repository, repository.user).catch((error) => {
    logger.error("Rule engine failed", { error, deliveryId });
  });

  return res.status(202).json({ message: "Accepted" });
});
