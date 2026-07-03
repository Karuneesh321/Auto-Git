import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const ruleRouter = Router();

const schema = z.object({
  repositoryId: z.string(),
  eventType: z.string().default("any"),
  keyword: z.string().optional().nullable(),
  action: z.string().min(1),
  slackEnabled: z.boolean().default(false),
  enabled: z.boolean().default(true)
});

ruleRouter.use(requireAuth);

ruleRouter.get("/", async (req, res) => {
  const rules = await prisma.rule.findMany({
    where: { repository: { userId: req.user!.id } },
    include: { repository: true },
    orderBy: { createdAt: "desc" }
  });
  res.json({ rules });
});

ruleRouter.post("/", async (req, res) => {
  const body = schema.parse(req.body);
  const repository = await prisma.repository.findFirstOrThrow({
    where: { id: body.repositoryId, userId: req.user!.id }
  });
  const rule = await prisma.rule.create({ data: { ...body, repositoryId: repository.id } });
  res.status(201).json({ rule });
});

ruleRouter.put("/:id", async (req, res) => {
  const body = schema.partial().parse(req.body);
  await prisma.rule.findFirstOrThrow({
    where: { id: req.params.id, repository: { userId: req.user!.id } }
  });
  const rule = await prisma.rule.update({ where: { id: req.params.id }, data: body });
  res.json({ rule });
});

ruleRouter.delete("/:id", async (req, res) => {
  await prisma.rule.findFirstOrThrow({
    where: { id: req.params.id, repository: { userId: req.user!.id } }
  });
  await prisma.rule.delete({ where: { id: req.params.id } });
  res.status(204).send();
});
