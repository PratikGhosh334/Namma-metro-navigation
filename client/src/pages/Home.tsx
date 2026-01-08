import { useState } from "react";
import { useStations, useCalculateRoute } from "@/hooks/use-metro";
import { Combobox } from "@/components/Combobox";
import { Button } from "@/components/ui/button";
import { RouteTimeline } from "@/components/RouteTimeline";
import { RouteSummaryCard } from "@/components/RouteSummaryCard";
import { ArrowDown, TrainFront, Navigation, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [fromId, setFromId] = useState<string>("");
  const [toId, setToId] = useState<string>("");
  
  const { data: stations, isLoading: isLoadingStations } = useStations();
  const { mutate: calculateRoute, data: routeData, isPending: isCalculating } = useCalculateRoute();
  const { toast } = useToast();

  const handleFindRoute = () => {
    if (!fromId || !toId) {
      toast({
        title: "Selection Missing",
        description: "Please select both a source and destination station.",
        variant: "destructive",
      });
      return;
    }

    if (fromId === toId) {
      toast({
        title: "Invalid Route",
        description: "Source and destination cannot be the same.",
        variant: "destructive",
      });
      return;
    }

    calculateRoute({ fromId: parseInt(fromId), toId: parseInt(toId) });
  };

  const stationOptions = stations?.map(s => ({
    value: s.id.toString(),
    label: s.name
  })) || [];

  return (
    <div className="min-h-screen bg-background font-sans selection:bg-primary/20">
      {/* Hero Section */}
      <header className="relative overflow-hidden bg-card border-b border-border/50 pb-12 pt-12 md:pt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-6">
              <TrainFront className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight text-foreground mb-4">
              Namma Metro <span className="text-primary">Navigator</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Find the fastest route across Bangalore. Simple, accurate, and made for commuters.
            </p>
          </motion.div>
        </div>
        
        {/* Abstract Background Decoration */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-30">
           <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-purple-200 rounded-full blur-[120px]" />
           <div className="absolute top-[20%] right-[10%] w-[30%] h-[50%] bg-green-200 rounded-full blur-[100px]" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 -mt-8 relative z-20 pb-20">
        {/* Search Card */}
        <Card className="p-6 md:p-8 shadow-xl shadow-purple-900/5 border-border bg-white rounded-2xl">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="w-full relative">
              <label className="text-xs font-semibold uppercase text-muted-foreground mb-2 block ml-1">From</label>
              <Combobox 
                options={stationOptions}
                value={fromId}
                onChange={setFromId}
                placeholder="Select start station"
                searchPlaceholder="Search station..."
                className="bg-background"
              />
            </div>

            <div className="hidden md:flex flex-col justify-center pt-6 text-muted-foreground/30">
               <ArrowDown className="w-6 h-6 -rotate-90" />
            </div>
            
            {/* Mobile arrow */}
            <div className="md:hidden text-muted-foreground/30">
               <ArrowDown className="w-6 h-6" />
            </div>

            <div className="w-full">
              <label className="text-xs font-semibold uppercase text-muted-foreground mb-2 block ml-1">To</label>
              <Combobox 
                options={stationOptions}
                value={toId}
                onChange={setToId}
                placeholder="Select destination"
                searchPlaceholder="Search station..."
                className="bg-background"
              />
            </div>
            
            <div className="w-full md:w-auto pt-6">
              <Button 
                onClick={handleFindRoute} 
                disabled={isCalculating || isLoadingStations}
                className="w-full h-12 px-8 rounded-xl font-semibold text-base shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5"
                size="lg"
              >
                {isCalculating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Finding...
                  </>
                ) : (
                  <>
                    <Navigation className="w-5 h-5 mr-2" />
                    Find Route
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {routeData && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="mt-8 space-y-8"
            >
              <div className="flex flex-col gap-8">
                <RouteSummaryCard 
                  durationMinutes={routeData.durationMinutes}
                  totalCost={routeData.totalCost}
                  stationCount={routeData.path.length}
                  interchangeCount={routeData.interchanges.length}
                />

                <Card className="p-6 md:p-8 border-border/60 bg-white/50 backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-display font-bold">Route Details</h3>
                    <div className="flex gap-4 text-xs font-medium">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-purple-600" />
                        <span>Purple Line</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-green-600" />
                        <span>Green Line</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute left-[13px] top-4 bottom-4 w-px bg-border -z-10" />
                    <RouteTimeline 
                      path={routeData.path}
                      interchanges={routeData.interchanges}
                    />
                  </div>
                </Card>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Empty State / Initial Instructions */}
        {!routeData && !isCalculating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-16 text-center text-muted-foreground/60"
          >
            <div className="w-full max-w-sm mx-auto p-8 border-2 border-dashed border-border rounded-2xl flex flex-col items-center">
              <TrainFront className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-sm font-medium">Select stations above to see your route</p>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
