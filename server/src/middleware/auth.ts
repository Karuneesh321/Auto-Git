import type { NextFunction, Request, Response } from "express";
import { verifySession } from "../utils/jwt.js";

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const payload = verifySession(token);
    req.user = { id: payload.sub, username: payload.username, githubId: "" };
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
};
