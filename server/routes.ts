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

      const calculateLeg = async (from: Station, toName: string, line: string, all: Station[]) => {
        const to = all.find(s => s.name === toName && s.line === line);
        if (!to) throw new Error(`Station ${toName} not found on ${line} line`);
        
        const lineStations = all.filter(s => s.line === line);
        if (from.sequence < to.sequence) {
          return lineStations.filter(s => s.sequence >= from.sequence && s.sequence <= to.sequence)
                             .sort((a, b) => a.sequence - b.sequence);
        } else {
          return lineStations.filter(s => s.sequence <= from.sequence && s.sequence >= to.sequence)
                             .sort((a, b) => b.sequence - a.sequence);
        }
      };

      const MAJESTIC = "Nadaprabhu Kempegowda Station Majestic";
      const RV_ROAD = "Rashtreeya Vidyalaya Road";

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
        // Multi-line route logic
        // Try direct interchange first
        let interchangeStation: string | null = null;
        
        // Purple <-> Green via Majestic
        if ((fromStation.line === "Purple" && toStation.line === "Green") || 
            (fromStation.line === "Green" && toStation.line === "Purple")) {
          interchangeStation = MAJESTIC;
        }
        // Green <-> Yellow via RV Road
        else if ((fromStation.line === "Green" && toStation.line === "Yellow") || 
                 (fromStation.line === "Yellow" && toStation.line === "Green")) {
          interchangeStation = RV_ROAD;
        }
        // Purple <-> Yellow via Majestic AND RV Road
        else if ((fromStation.line === "Purple" && toStation.line === "Yellow") || 
                 (fromStation.line === "Yellow" && toStation.line === "Purple")) {
          // This requires two changes
          interchanges.push(MAJESTIC, RV_ROAD);
          
          if (fromStation.line === "Purple") {
            // Purple -> Majestic (Green) -> RV Road (Yellow) -> To
            const leg1 = await calculateLeg(fromStation, MAJESTIC, "Purple", allStations);
            const leg2 = await calculateLeg(findStation(MAJESTIC, "Green")!, RV_ROAD, "Green", allStations);
            const leg3 = await calculateLeg(findStation(RV_ROAD, "Yellow")!, toStation.name, "Yellow", allStations);
            path = [...leg1, ...leg2.slice(1), ...leg3.slice(1)];
          } else {
            // Yellow -> RV Road (Green) -> Majestic (Purple) -> To
            const leg1 = await calculateLeg(fromStation, RV_ROAD, "Yellow", allStations);
            const leg2 = await calculateLeg(findStation(RV_ROAD, "Green")!, MAJESTIC, "Green", allStations);
            const leg3 = await calculateLeg(findStation(MAJESTIC, "Purple")!, toStation.name, "Purple", allStations);
            path = [...leg1, ...leg2.slice(1), ...leg3.slice(1)];
          }
        }

        if (interchangeStation && interchanges.length === 0) {
          interchanges.push(interchangeStation);
          const leg1 = await calculateLeg(fromStation, interchangeStation, fromStation.line, allStations);
          const leg2 = await calculateLeg(findStation(interchangeStation, toStation.line)!, toStation.name, toStation.line, allStations);
          path = [...leg1, ...leg2.slice(1)];
        }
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
