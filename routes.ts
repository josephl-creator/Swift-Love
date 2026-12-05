import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import * as cheerio from "cheerio";

import { seed } from "./seed";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed the database on startup
  seed().catch(console.error);
  
  app.post(api.scrapes.process.path, async (req, res) => {
    try {
      const { url } = api.scrapes.process.input.parse(req.body);
      
      // Basic validation to ensure protocol
      const targetUrl = url.startsWith('http') ? url : `https://${url}`;
      
      console.log(`Scraping: ${targetUrl}`);
      const response = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch URL: ${response.statusText}`);
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      // Extract CSS
      const css: any[] = [];
      $('style').each((_, el) => {
        css.push({ type: 'inline', content: $(el).html() || '' });
      });
      $('link[rel="stylesheet"]').each((_, el) => {
        css.push({ type: 'external', url: $(el).attr('href') });
      });

      // Extract JS
      const js: any[] = [];
      $('script').each((_, el) => {
        const src = $(el).attr('src');
        if (src) {
          js.push({ type: 'external', url: src });
        } else {
          const content = $(el).html();
          if (content && content.trim()) {
            js.push({ type: 'inline', content: content });
          }
        }
      });

      // Extract Meta
      const meta = {
        title: $('title').text() || url,
        description: $('meta[name="description"]').attr('content'),
        icon: $('link[rel="icon"]').attr('href') || $('link[rel="shortcut icon"]').attr('href')
      };

      // Save to history (fire and forget)
      storage.saveScrape({
        url: targetUrl,
        title: meta.title,
        stats: {
          htmlSize: html.length,
          cssCount: css.length,
          jsCount: js.length
        }
      }).catch(console.error);

      res.json({
        html,
        css,
        js,
        meta
      });

    } catch (err) {
      console.error('Scrape error:', err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ 
        message: err instanceof Error ? err.message : "Failed to scrape website" 
      });
    }
  });

  app.get(api.scrapes.list.path, async (req, res) => {
    const history = await storage.getHistory();
    res.json(history);
  });

  app.delete(api.scrapes.delete.path, async (req, res) => {
    const success = await storage.deleteScrape(Number(req.params.id));
    if (!success) {
      return res.status(404).json({ message: "Scrape not found" });
    }
    res.json({ success: true });
  });

  return httpServer;
}
