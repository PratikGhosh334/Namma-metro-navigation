import { z } from 'zod';
import { stations, insertStationSchema, routeRequestSchema, routeResponseSchema } from './schema';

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
};

export const api = {
  stations: {
    list: {
      method: 'GET' as const,
      path: '/api/stations',
      responses: {
        200: z.array(z.custom<typeof stations.$inferSelect>()),
      },
    },
    calculateRoute: {
      method: 'POST' as const,
      path: '/api/route',
      input: routeRequestSchema,
      responses: {
        200: routeResponseSchema,
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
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

export type Station = z.infer<typeof insertStationSchema>;
export type RouteRequest = z.infer<typeof routeRequestSchema>;
export type RouteResponse = z.infer<typeof routeResponseSchema>;
