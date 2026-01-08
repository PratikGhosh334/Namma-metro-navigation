import { useQuery, useMutation } from "@tanstack/react-query";
import { api, type Station, type RouteResponse, type RouteRequest } from "@shared/routes";

// GET /api/stations
export function useStations() {
  return useQuery({
    queryKey: [api.stations.list.path],
    queryFn: async () => {
      const res = await fetch(api.stations.list.path);
      if (!res.ok) throw new Error("Failed to fetch stations");
      return api.stations.list.responses[200].parse(await res.json());
    },
    staleTime: 1000 * 60 * 60, // Stations rarely change, cache for 1 hour
  });
}

// POST /api/route
export function useCalculateRoute() {
  return useMutation({
    mutationFn: async (data: RouteRequest) => {
      const res = await fetch(api.stations.calculateRoute.path, {
        method: api.stations.calculateRoute.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.stations.calculateRoute.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        if (res.status === 404) {
          const error = api.stations.calculateRoute.responses[404].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to calculate route");
      }

      return api.stations.calculateRoute.responses[200].parse(await res.json());
    },
  });
}
