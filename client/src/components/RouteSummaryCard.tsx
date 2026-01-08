import { Clock, IndianRupee, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

interface RouteSummaryCardProps {
  durationMinutes: number;
  totalCost: number;
  stationCount: number;
  interchangeCount: number;
}

export function RouteSummaryCard({ durationMinutes, totalCost, stationCount, interchangeCount }: RouteSummaryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Card className="p-6 bg-gradient-to-br from-white to-gray-50 border-border/60 shadow-lg relative overflow-hidden">
        {/* Decorational background elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/5 rounded-full -ml-12 -mb-12 blur-2xl pointer-events-none" />

        <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">Journey Summary</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex flex-col">
            <div className="flex items-center text-muted-foreground mb-1">
              <Clock className="w-4 h-4 mr-2" />
              <span className="text-xs font-medium">Duration</span>
            </div>
            <span className="text-2xl font-display font-bold text-foreground">
              {durationMinutes} <span className="text-sm font-sans font-normal text-muted-foreground">min</span>
            </span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center text-muted-foreground mb-1">
              <IndianRupee className="w-4 h-4 mr-2" />
              <span className="text-xs font-medium">Fare</span>
            </div>
            <span className="text-2xl font-display font-bold text-foreground">
              ₹{totalCost}
            </span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center text-muted-foreground mb-1">
              <MapPin className="w-4 h-4 mr-2" />
              <span className="text-xs font-medium">Stations</span>
            </div>
            <span className="text-2xl font-display font-bold text-foreground">
              {stationCount}
            </span>
          </div>
          
           <div className="flex flex-col">
            <div className="flex items-center text-muted-foreground mb-1">
              <span className="text-xs font-medium">Interchanges</span>
            </div>
            <span className="text-2xl font-display font-bold text-foreground">
              {interchangeCount}
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
