import { db } from "./db";
import { stations, type Station, type InsertStation } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getAllStations(): Promise<Station[]>;
  getStation(id: number): Promise<Station | undefined>;
  seedStations(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getAllStations(): Promise<Station[]> {
    return await db.select().from(stations).orderBy(stations.name);
  }

  async getStation(id: number): Promise<Station | undefined> {
    const [station] = await db.select().from(stations).where(eq(stations.id, id));
    return station;
  }

  async seedStations(): Promise<void> {
    const existing = await this.getAllStations();
    if (existing.length > 0) return;

    // Bangalore Metro Data (Simplified for MVP)
    const purpleLine = [
      "Whitefield (Kadugodi)", "Hopefarm Channasandra", "Kadugodi Tree Park", "Pattandur Agrahara",
      "Sri Sathya Sai Hospital", "Nallurhalli", "Kundalahalli", "Seetharampalya", "Hoodi",
      "Garudacharapalya", "Singayyanapalya", "Krishnarajapura (KR Puram)", "Benniganahalli",
      "Baiyappanahalli", "Swami Vivekananda Road", "Indiranagar", "Halasuru", "Trinity",
      "Mahatma Gandhi Road", "Cubbon Park", "Dr. B.R. Ambedkar Station Vidhana Soudha",
      "Sir M. Visvesvaraya Station", "Nadaprabhu Kempegowda Station Majestic", // Interchange
      "City Railway Station", "Magadi Road", "Hosahalli", "Vijayanagar", "Attiguppe",
      "Deepanjali Nagar", "Mysore Road", "Nayandahalli", "Rajarajeshwari Nagar",
      "Jnanabharathi", "Pattanagere", "Kengeri Bus Terminal", "Kengeri", "Challaghatta"
    ];

    const greenLine = [
      "Nagasandra", "Dasarahalli", "Jalahalli", "Peenya Industry", "Peenya",
      "Goraguntepalya", "Yeshwanthpur", "Sandal Soap Factory", "Mahalakshmi",
      "Rajajinagar", "Mahakavi Kuvempu Road", "Srirampura", "Mantri Square Sampige Road",
      "Nadaprabhu Kempegowda Station Majestic", // Interchange
      "Chickpete", "Krishna Rajendra Market", "National College", "Lalbagh",
      "South End Circle", "Jayanagar", "Rashtreeya Vidyalaya Road", "Banashankari",
      "Jaya Prakash Nagar", "Yelachenahalli", "Konankunte Cross", "Doddakallasandra",
      "Vajarahalli", "Thalaghattapura", "Silk Institute"
    ];

    const yellowLine = [
      "Rashtreeya Vidyalaya Road", // Interchange with Green
      "Jayadeva Hospital",
      "BTM Layout",
      "Central Silk Board",
      "Bommanahalli",
      "Hongasandra",
      "Kudlu Gate",
      "Singasandra",
      "Hosa Road",
      "Beratena Agrahara",
      "Electronic City",
      "Konappana Agrahara",
      "Huskhur Road",
      "Hebbagodi",
      "Bommasandra"
    ];

    const stationData: InsertStation[] = [];

    purpleLine.forEach((name, index) => {
      stationData.push({ name, line: "Purple", sequence: index + 1 });
    });

    greenLine.forEach((name, index) => {
      stationData.push({ name, line: "Green", sequence: index + 1 });
    });

    yellowLine.forEach((name, index) => {
      stationData.push({ name, line: "Yellow", sequence: index + 1 });
    });

    await db.insert(stations).values(stationData);
  }
}

export const storage = new DatabaseStorage();
