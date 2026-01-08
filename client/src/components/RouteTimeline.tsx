import { Station } from "@shared/routes";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Train, ArrowRightLeft } from "lucide-react";

interface RouteTimelineProps {
  path: Station[];
  interchanges: string[];
}

export function RouteTimeline({ path, interchanges }: RouteTimelineProps) {
  // Helper to determine line color
  const getLineColor = (line: string) => {
    const l = line.toLowerCase();
    if (l === "purple") return "bg-purple-600";
    if (l === "green") return "bg-green-600";
    if (l === "yellow") return "bg-[hsl(var(--accent-yellow))]";
    return "bg-slate-400";
  };

  const getLineBorderColor = (line: string) => {
    const l = line.toLowerCase();
    if (l === "purple") return "border-purple-600";
    if (l === "green") return "border-green-600";
    if (l === "yellow") return "border-[hsl(var(--accent-yellow))]";
    return "border-slate-400";
  };
  
  const getLineTextColor = (line: string) => {
    const l = line.toLowerCase();
    if (l === "purple") return "text-purple-600";
    if (l === "green") return "text-green-600";
    if (l === "yellow") return "text-yellow-600 dark:text-yellow-500";
    return "text-slate-600";
  };

  // Group stations by consecutive line segments to draw contiguous lines
  // This is a simplified visual approach: just iterate and draw
  
  return (
    <div className="relative pl-6 py-4 space-y-0">
      {path.map((station, index) => {
        const isStart = index === 0;
        const isEnd = index === path.length - 1;
        const isInterchange = interchanges.includes(station.name);
        
        // Determine the connecting line color for the NEXT segment
        // If current is Purple and next is Purple, line is Purple.
        // If current is Purple and next is Green (interchange), we usually color the outgoing line
        const nextStation = path[index + 1];
        const connectorColor = nextStation ? getLineColor(nextStation.line) : "bg-transparent";
        
        return (
          <motion.div 
            key={station.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className="relative flex items-start group min-h-[3rem]"
          >
            {/* The vertical connector line */}
            {!isEnd && (
              <div 
                className={cn(
                  "absolute left-[11px] top-6 w-1 h-[calc(100%+0.5rem)] -z-10 opacity-30",
                  connectorColor
                )} 
              />
            )}

            {/* The Dot/Icon */}
            <div className={cn(
              "z-10 flex items-center justify-center w-6 h-6 rounded-full border-2 bg-white shrink-0 shadow-sm transition-transform group-hover:scale-110",
              getLineBorderColor(station.line),
              isStart || isEnd ? "w-8 h-8 -ml-1 border-4" : ""
            )}>
              {isStart || isEnd ? (
                <div className={cn("w-3 h-3 rounded-full", getLineColor(station.line))} />
              ) : isInterchange ? (
                <ArrowRightLeft className="w-3 h-3 text-foreground/70" />
              ) : (
                <div className={cn("w-2 h-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity", getLineColor(station.line))} />
              )}
            </div>

            {/* Content */}
            <div className={cn("ml-4 pb-6 flex-1", isEnd && "pb-0")}>
              <div className="flex items-baseline justify-between">
                <h4 className={cn(
                  "font-medium text-base",
                  (isStart || isEnd) ? "text-lg font-bold text-foreground" : "text-foreground/80",
                  isInterchange && "font-bold"
                )}>
                  {station.name}
                </h4>
                {isInterchange && (
                   <span className="text-xs font-bold uppercase tracking-wider text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100 ml-2">
                     Change Here
                   </span>
                )}
              </div>
              
              <div className="flex items-center gap-2 mt-0.5">
                 <span className={cn(
                   "text-xs font-semibold uppercase tracking-wider",
                   getLineTextColor(station.line)
                 )}>
                   {station.line} Line
                 </span>
                 
                 {isStart && <span className="text-xs text-muted-foreground">• Start Journey</span>}
                 {isEnd && <span className="text-xs text-muted-foreground">• Destination</span>}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
