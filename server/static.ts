import express, { type Express } from "express";
import fs from "fs";
import path from "path";

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use(express.static(distPath));

  // Sitemap and other server-side routes are handled in routes.ts
  // which is registered BEFORE serveStatic in index.ts

  // fall through to index.html if the file doesn't exist
  app.use("*", (req, res, next) => {
    // If it's an API route or sitemap, let it fall through if not matched
    if (req.path.startsWith("/api") || req.path === "/sitemap.xml") {
      return next();
    }
    
    // For SPA routing, any other route should serve index.html
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
