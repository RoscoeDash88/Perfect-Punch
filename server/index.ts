import "./loadEnv";
import express, { type Express } from "express";
import { createServer } from "http";
import { registerRoutes, registerStripeWebhook } from "./routes";
import { serveStatic } from "./static";

const app = express();
app.set("trust proxy", 1);

registerStripeWebhook(app);
app.use(express.json());

const httpServer = createServer(app);
registerRoutes(httpServer, app).then(async () => {
  await serveStatic(app, httpServer);
  const port = parseInt(process.env.PORT || "5000");
  httpServer.listen(port, "0.0.0.0", () => {
    console.log(`Boxing Coach Pro running on port ${port}`);
  });
}).catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
