import { env } from "./env.js";

export const allowedOrigins = Array.from(
  new Set(
    [env.CLIENT_URL, ...(env.CLIENT_URLS ?? "").split(",")]
      .map((origin) => origin.trim())
      .filter(Boolean)
  )
);

export const isAllowedOrigin = (origin: string | undefined) => {
  if (!origin) return true;
  return allowedOrigins.includes(origin);
};
