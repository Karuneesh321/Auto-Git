import type { Request } from "express";
import { env } from "./env.js";

const localApiBaseUrl = "http://localhost:8080";

const stripTrailingSlash = (value: string) => value.replace(/\/+$/, "");

export const getPublicApiBaseUrl = (req?: Request) => {
  if (env.API_BASE_URL && (env.NODE_ENV !== "production" || env.API_BASE_URL !== localApiBaseUrl)) {
    return stripTrailingSlash(env.API_BASE_URL);
  }

  if (!req) return stripTrailingSlash(env.API_BASE_URL);

  const forwardedProto = req.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = req.get("x-forwarded-host")?.split(",")[0]?.trim();
  const proto = forwardedProto || req.protocol;
  const host = forwardedHost || req.get("host");

  if (!host) return stripTrailingSlash(env.API_BASE_URL);
  return `${proto}://${host}`;
};

export const getOAuthCallbackUrl = (req?: Request) => `${getPublicApiBaseUrl(req)}/auth/callback`;

export const getWebhookCallbackUrl = () =>
  env.GITHUB_WEBHOOK_CALLBACK_URL ?? `${getPublicApiBaseUrl()}/webhooks/github`;
