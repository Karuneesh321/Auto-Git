import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { decrypt } from "../utils/crypto.js";
import { GitHubService } from "../services/github.service.js";

export const repositoryRouter = Router();

repositoryRouter.use(requireAuth);

repositoryRouter.get("/", async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
  const github = new GitHubService(decrypt(user.accessToken));
  const [available, connected] = await Promise.all([
    github.listUserRepositories(),
    prisma.repository.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } })
  ]);
  res.json({ available, connected });
});

repositoryRouter.post("/connect", async (req, res, next) => {
  try {
    const body = z.object({
      repoId: z.number(),
      name: z.string(),
      owner: z.string()
    }).parse(req.body);

    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
    const github = new GitHubService(decrypt(user.accessToken));
    const webhook = await github.createWebhook(body.owner, body.name);

    const repository = await prisma.repository.upsert({
      where: { repoId: String(body.repoId) },
      update: { webhookId: String(webhook.id), userId: user.id, owner: body.owner, name: body.name },
      create: {
        repoId: String(body.repoId),
        name: body.name,
        owner: body.owner,
        webhookId: String(webhook.id),
        userId: user.id
      }
    });
    res.status(201).json({ repository });
  } catch (error) {
    next(error);
  }
});

repositoryRouter.delete("/:id", async (req, res, next) => {
  try {
    const repository = await prisma.repository.findFirstOrThrow({
      where: { id: req.params.id, userId: req.user!.id }
    });
    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
    const github = new GitHubService(decrypt(user.accessToken));
    await github.deleteWebhook(repository.owner, repository.name, Number(repository.webhookId));
    await prisma.repository.delete({ where: { id: repository.id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
