import type { Request } from "express";

export const captureRawBody = (req: Request, _res: unknown, buffer: Buffer) => {
  if (buffer.length) {
    req.rawBody = Buffer.from(buffer);
  }
};
