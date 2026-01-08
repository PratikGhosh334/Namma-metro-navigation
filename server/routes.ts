import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { Station } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed database on startup
  await storage.seedStations();

  app.get(api.stations.list.path, async (req, res) => {
    const stations = await storage.getAllStations();
    res.json(stations);
  });

  app.post(api.stations.calculateRoute.path, async (req, res) => {
    try {
      const { fromId, toId } = api.stations.calculateRoute.input.parse(req.body);
      
      const allStations = await storage.getAllStations();
      const fromStation = allStations.find(s => s.id === fromId);
      const toStation = allStations.find(s => s.id === toId);

      if (!fromStation || !toStation) {
        return res.status(404).json({ message: "Station not found" });
      }

      let path: Station[] = [];
      let interchanges: string[] = [];
      let totalCost = 0;
      let durationMinutes = 0;

      // Helper to find station by name in specific line
      const findStation = (name: string, line: string) => 
        allStations.find(s => s.name === name && s.line === line);

      const MAJESTIC = "Nadaprabhu Kempegowda Station Majestic";

      if (fromStation.line === toStation.line) {
        // Direct route
        const lineStations = allStations.filter(s => s.line === fromStation.line);
        const startSeq = fromStation.sequence;
        const endSeq = toStation.sequence;
        
        if (startSeq < endSeq) {
          path = lineStations.filter(s => s.sequence >= startSeq && s.sequence <= endSeq)
                             .sort((a, b) => a.sequence - b.sequence);
        } else {
          path = lineStations.filter(s => s.sequence <= startSeq && s.sequence >= endSeq)
                             .sort((a, b) => b.sequence - a.sequence);
        }
      } else {
        // Route via Majestic (Interchange)
        interchanges.push(MAJESTIC);
        
        // Leg 1: From -> Majestic
        const startLineMajestic = findStation(MAJESTIC, fromStation.line);
        if (!startLineMajestic) throw new Error("Majestic not found on start line");
        
        const leg1Stations = allStations.filter(s => s.line === fromStation.line);
        let leg1: Station[] = [];
        
        if (fromStation.sequence < startLineMajestic.sequence) {
          leg1 = leg1Stations.filter(s => s.sequence >= fromStation.sequence && s.sequence <= startLineMajestic.sequence)
                             .sort((a, b) => a.sequence - b.sequence);
        } else {
          leg1 = leg1Stations.filter(s => s.sequence <= fromStation.sequence && s.sequence >= startLineMajestic.sequence)
                             .sort((a, b) => b.sequence - a.sequence);
        }

        // Leg 2: Majestic -> To
        const endLineMajestic = findStation(MAJESTIC, toStation.line);
        if (!endLineMajestic) throw new Error("Majestic not found on end line");
        
        const leg2Stations = allStations.filter(s => s.line === toStation.line);
        let leg2: Station[] = [];
        
        if (endLineMajestic.sequence < toStation.sequence) {
          leg2 = leg2Stations.filter(s => s.sequence >= endLineMajestic.sequence && s.sequence <= toStation.sequence)
                             .sort((a, b) => a.sequence - b.sequence);
        } else {
          leg2 = leg2Stations.filter(s => s.sequence <= endLineMajestic.sequence && s.sequence >= endLineMajestic.sequence)
                             .sort((a, b) => b.sequence - a.sequence);
        }

        // Combine legs (remove duplicate Majestic)
        path = [...leg1, ...leg2.slice(1)];
      }

      // Calculate simplified cost and duration
      // Base fare 10, +2 per station roughly
      // Duration: 2 mins per station + 5 mins for interchange
      const numberOfStops = path.length - 1;
      totalCost = 10 + (numberOfStops * 2.5); // Example fare logic
      totalCost = Math.min(60, Math.ceil(totalCost / 5) * 5); // Cap at 60, round to nearest 5
      
      durationMinutes = numberOfStops * 2.5; // 2.5 mins avg between stations
      if (interchanges.length > 0) durationMinutes += 5; // 5 mins for interchange
      durationMinutes = Math.ceil(durationMinutes);

      res.json({
        path,
        totalCost,
        durationMinutes,
        interchanges
      });

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}
