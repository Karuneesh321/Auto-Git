import { Router } from "express";
import { prisma } from "../config/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const statsRouter = Router();

statsRouter.use(requireAuth);

statsRouter.get("/", async (req, res) => {
  const userId = req.user!.id;
  const [repositories, events, actions, slackNotifications, recentActivity] = await Promise.all([
    prisma.repository.count({ where: { userId } }),
    prisma.event.count({ where: { repository: { userId } } }),
    prisma.actionLog.count({ where: { event: { repository: { userId } } } }),
    prisma.rule.count({ where: { repository: { userId }, slackEnabled: true } }),
    prisma.event.findMany({
      where: { repository: { userId } },
      include: { repository: true, actionLogs: true },
      orderBy: { createdAt: "desc" },
      take: 10
    })
  ]);

  res.json({ stats: { repositories, events, actions, slackNotifications }, recentActivity });
});
