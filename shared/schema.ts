import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const stations = pgTable("stations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  line: text("line").notNull(), // 'Purple', 'Green'
  sequence: integer("sequence").notNull(), // Order on the line
});

export const insertStationSchema = createInsertSchema(stations).omit({ id: true });

export type Station = typeof stations.$inferSelect;
export type InsertStation = z.infer<typeof insertStationSchema>;

// API Types
export const routeRequestSchema = z.object({
  fromId: z.number(),
  toId: z.number(),
});
export type RouteRequest = z.infer<typeof routeRequestSchema>;

export const routeResponseSchema = z.object({
  path: z.array(z.custom<Station>()),
  totalCost: z.number(),
  durationMinutes: z.number(),
  interchanges: z.array(z.string()), // Names of interchange stations
});
export type RouteResponse = z.infer<typeof routeResponseSchema>;
