import { z } from 'zod';
import { scrapes, insertScrapeSchema, scrapeRequestSchema, scrapeResponseSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  external: z.object({
    message: z.string(),
    details: z.string().optional(),
  })
};

export const api = {
  scrapes: {
    process: {
      method: 'POST' as const,
      path: '/api/scrape',
      input: scrapeRequestSchema,
      responses: {
        200: scrapeResponseSchema,
        400: errorSchemas.validation,
        500: errorSchemas.external,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/history',
      responses: {
        200: z.array(z.custom<typeof scrapes.$inferSelect>()),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/history/:id',
      responses: {
        200: z.object({ success: z.boolean() }),
        404: errorSchemas.notFound,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
