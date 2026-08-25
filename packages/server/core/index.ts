import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import router from "./scripts/server/router.js";
import http from "http";
import { chekStructure } from "./chekFolders.js";
import { initWebSocket } from "./scripts/utils/websocket.js";
import { Logger } from "@scripts/utils/Logger.js"

const Logger_1 = new Logger()

dotenv.config();
const PORT = 7000;
const app = express();
const server = http.createServer(app);

initWebSocket(server);

app.use(cors());
app.use(express.json());
app.use("/api", router);

const start = async () => {
  await chekStructure();
  try {
    server.listen(PORT, () => Logger_1.info(`server started on port ${PORT}`));
  } catch (error) {
    if (typeof error === "string") Logger_1.error(error);
  }
};

export const startApp = start;
