import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, slugify } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // SEO Redirects for categories
  app.get("/category/:category", async (req, res, next) => {
    const originalCategory = req.params.category;
    const normalizedCategory = slugify(originalCategory);

    if (originalCategory !== normalizedCategory) {
      return res.redirect(301, `/category/${normalizedCategory}`);
    }
    
    // In production, we want this to fall through to serveStatic which serves index.html
    // In development, setupVite will handle it
    next();
  });

  app.get(api.posts.list.path, async (req, res) => {
    try {
      // Validate input if needed, though optional
      const category = req.query.category as string | undefined;
      const posts = await storage.getPosts(category);
      res.json(posts);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.posts.get.path, async (req, res) => {
    try {
      const slug = req.params.slug;
      const post = await storage.getPost(slug);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      res.json(post);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.posts.categories.path, async (req, res) => {
    const categories = await storage.getCategories();
    res.json(categories);
  });

  app.get("/sitemap.xml", async (req, res) => {
    try {
      const posts = await storage.getPosts();
      const categories = await storage.getCategories();
      
      // Use the actual request host if available, otherwise fallback to a default
      // On Vercel, req.get("host") should return the correct domain
      const host = req.get("host");
      const protocol = req.protocol || "https";
      const baseUrl = `${protocol}://${host}`;

      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${baseUrl}/contact</loc>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${baseUrl}/subscribe</loc>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  ${categories.map(cat => `
  <url>
    <loc>${baseUrl}/category/${slugify(cat)}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join('')}
  ${posts.map(post => `
  <url>
    <loc>${baseUrl}/post/${post.slug}</loc>
    <lastmod>${post.date}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`).join('')}
</urlset>`;

      res.header("Content-Type", "application/xml");
      res.send(sitemap);
    } catch (err) {
      console.error("Sitemap generation error:", err);
      res.status(500).end();
    }
  });

  return httpServer;
}
