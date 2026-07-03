import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const eventRouter = Router();

eventRouter.use(requireAuth);

eventRouter.get("/", async (req, res) => {
  const query = z.object({
    search: z.string().optional(),
    eventType: z.string().optional(),
    page: z.coerce.number().default(1),
    pageSize: z.coerce.number().max(100).default(25)
  }).parse(req.query);

  const where = {
    repository: { userId: req.user!.id },
    ...(query.eventType ? { eventType: query.eventType } : {}),
    ...(query.search
      ? { repository: { userId: req.user!.id, OR: [{ name: { contains: query.search, mode: "insensitive" as const } }, { owner: { contains: query.search, mode: "insensitive" as const } }] } }
      : {})
  };

  const [events, total] = await Promise.all([
    prisma.event.findMany({
      where,
      include: { repository: true, actionLogs: true },
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize
    }),
    prisma.event.count({ where })
  ]);
  res.json({ events, total });
});
