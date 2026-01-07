import { z } from 'zod';
import { insertEpisodeSchema, episodes, categories, chatRequestSchema, searchSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  episodes: {
    list: {
      method: 'GET' as const,
      path: '/api/episodes',
      input: searchSchema,
      responses: {
        200: z.array(z.custom<typeof episodes.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/episodes/:id',
      responses: {
        200: z.custom<typeof episodes.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    sync: {
      method: 'POST' as const,
      path: '/api/episodes/sync',
      responses: {
        200: z.object({ message: z.string(), count: z.number() }),
        500: errorSchemas.internal,
      },
    },
  },
  categories: {
    list: {
      method: 'GET' as const,
      path: '/api/categories',
      responses: {
        200: z.array(z.custom<typeof categories.$inferSelect>()),
      },
    },
  },
  chat: {
    message: {
      method: 'POST' as const,
      path: '/api/chat',
      input: chatRequestSchema,
      responses: {
        200: z.object({ 
          response: z.string(),
          sources: z.array(z.custom<typeof episodes.$inferSelect>())
        }),
        500: errorSchemas.internal,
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
