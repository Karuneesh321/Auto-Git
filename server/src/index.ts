import http from "node:http";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { prisma } from "./config/prisma.js";
import { initSocket } from "./config/socket.js";
import { createApp } from "./app.js";

const server = http.createServer(createApp());
initSocket(server);

server.listen(env.PORT, () => {
  logger.info(`API listening on port ${env.PORT}`);
});

const shutdown = async () => {
  logger.info("Shutting down API");
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
