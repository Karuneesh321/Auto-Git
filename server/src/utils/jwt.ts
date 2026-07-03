import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

type JwtPayload = {
  sub: string;
  username: string;
};

export const signSession = (payload: JwtPayload) =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: "7d" });

export const verifySession = (token: string) =>
  jwt.verify(token, env.JWT_SECRET) as JwtPayload;
