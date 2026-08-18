import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import type { Server } from "http";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function serveStatic(app: Express, httpServer: Server) {
  if (process.env.NODE_ENV === "production") {
    const distPath = path.resolve(__dirname, "public");
    const fallback = path.resolve(process.cwd(), "dist/public");
    const staticRoot = fs.existsSync(distPath) ? distPath : fallback;

    if (!fs.existsSync(staticRoot)) {
      throw new Error(`Could not find the build directory: ${staticRoot}`);
    }

    app.use(express.static(staticRoot));
    app.use("*", (_req, res) => {
      res.sendFile(path.resolve(staticRoot, "index.html"));
    });
    return;
  }

  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    configFile: path.resolve(process.cwd(), "vite.config.ts"),
    server: {
      middlewareMode: true,
      hmr: { server: httpServer },
      allowedHosts: true,
    },
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    try {
      const url = req.originalUrl;
      const templatePath = path.resolve(process.cwd(), "client/index.html");
      let template = await fs.promises.readFile(templatePath, "utf-8");
      template = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(template);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}
