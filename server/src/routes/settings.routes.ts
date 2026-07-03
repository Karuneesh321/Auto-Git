import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { encrypt } from "../utils/crypto.js";

export const settingsRouter = Router();

settingsRouter.use(requireAuth);

settingsRouter.put("/slack", async (req, res) => {
  const { slackWebhookUrl } = z.object({ slackWebhookUrl: z.string().url().optional().nullable() }).parse(req.body);
  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data: { slackWebhookUrl: slackWebhookUrl ? encrypt(slackWebhookUrl) : null },
    select: { id: true, username: true, slackWebhookUrl: true }
  });
  res.json({ user: { ...user, slackWebhookUrl: undefined, slackConfigured: Boolean(user.slackWebhookUrl) } });
});
