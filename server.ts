import express from "express";
import { createServer as createViteServer } from "vite";
import { createServer as createHttpServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import AdmZip from "adm-zip";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 5000;
  const EXCLUDED_DIRS = new Set(["node_modules", "dist", ".git", ".next", ".trunk"]);
  const EXCLUDED_FILES = new Set([".DS_Store", "Thumbs.db"]);

  // API Route to download the app
  app.get("/api/download-app", (req, res) => {
    try {
      const zip = new AdmZip();
      const projectRoot = process.cwd();

      const addToZip = (fullPath: string) => {
        const relativePath = path.relative(projectRoot, fullPath);
        const name = path.basename(fullPath);

        if (!relativePath || EXCLUDED_FILES.has(name)) return;

        let stats: fs.Stats;
        try {
          stats = fs.statSync(fullPath);
        } catch {
          return;
        }

        if (stats.isDirectory()) {
          if (EXCLUDED_DIRS.has(name)) return;
          const children = fs.readdirSync(fullPath);
          children.forEach((child) => addToZip(path.join(fullPath, child)));
          return;
        }

        try {
          const fileData = fs.readFileSync(fullPath);
          zip.addFile(relativePath, fileData);
        } catch {
          // Ignore unreadable files so one bad file does not break the download.
        }
      };

      fs.readdirSync(projectRoot).forEach((item) => {
        addToZip(path.join(projectRoot, item));
      });

      const buffer = zip.toBuffer();

      res.set({
        "Content-Type": "application/zip",
        "Content-Disposition": "attachment; filename=NovelKita.zip",
        "Content-Length": buffer.length,
      });

      res.send(buffer);
    } catch (error) {
      console.error("Error creating ZIP:", error);
      res.status(500).json({ error: "Failed to create application bundle." });
    }
  });

  const httpServer = createHttpServer(app);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
