import axios from "axios";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { getOAuthCallbackUrl } from "../config/public-url.js";
import { requireAuth } from "../middleware/auth.js";
import { encrypt } from "../utils/crypto.js";
import { signSession } from "../utils/jwt.js";

export const authRouter = Router();

authRouter.post("/github", (req, res) => {
  const redirectUri = getOAuthCallbackUrl(req);
  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: "read:user user:email repo admin:repo_hook",
    allow_signup: "true"
  });
  res.json({ url: `https://github.com/login/oauth/authorize?${params.toString()}` });
});

authRouter.get("/callback", async (req, res, next) => {
  try {
    const { code } = z.object({ code: z.string() }).parse(req.query);
    const redirectUri = getOAuthCallbackUrl(req);
    const tokenResponse = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: redirectUri
      },
      { headers: { Accept: "application/json" } }
    );

    const accessToken = tokenResponse.data.access_token as string;
    const userResponse = await axios.get("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const emailResponse = await axios.get("https://api.github.com/user/emails", {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const primaryEmail = emailResponse.data.find((email: { primary: boolean }) => email.primary)?.email;

    const user = await prisma.user.upsert({
      where: { githubId: String(userResponse.data.id) },
      update: {
        username: userResponse.data.login,
        avatar: userResponse.data.avatar_url,
        email: primaryEmail,
        accessToken: encrypt(accessToken)
      },
      create: {
        githubId: String(userResponse.data.id),
        username: userResponse.data.login,
        avatar: userResponse.data.avatar_url,
        email: primaryEmail,
        accessToken: encrypt(accessToken)
      }
    });

    const jwt = signSession({ sub: user.id, username: user.username });
    res.redirect(`${env.CLIENT_URL}/auth/callback?token=${jwt}`);
  } catch (error) {
    next(error);
  }
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, username: true, avatar: true, email: true, slackWebhookUrl: true }
  });
  res.json({ user: user ? { ...user, slackWebhookUrl: undefined, slackConfigured: Boolean(user.slackWebhookUrl) } : null });
});
