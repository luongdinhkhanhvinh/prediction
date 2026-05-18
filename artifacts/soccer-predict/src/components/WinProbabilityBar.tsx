import React from 'react';
import { cn } from "@/lib/utils";

interface WinProbabilityBarProps {
  homePct: number;
  drawPct: number;
  awayPct: number;
  className?: string;
  showLabels?: boolean;
}

export function WinProbabilityBar({ homePct, drawPct, awayPct, className, showLabels = false }: WinProbabilityBarProps) {
  return (
    <div className={cn("w-full flex flex-col gap-1.5", className)}>
      {showLabels && (
        <div className="flex justify-between text-xs font-medium">
          <span className="text-primary">{homePct.toFixed(1)}%</span>
          <span className="text-muted-foreground">{drawPct.toFixed(1)}%</span>
          <span className="text-green-600">{awayPct.toFixed(1)}%</span>
        </div>
      )}
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
        <div 
          className="bg-primary transition-all duration-500 ease-in-out" 
          style={{ width: `${homePct}%` }} 
          title={`Home: ${homePct}%`}
        />
        <div 
          className="bg-muted-foreground/40 transition-all duration-500 ease-in-out" 
          style={{ width: `${drawPct}%` }}
          title={`Draw: ${drawPct}%`}
        />
        <div 
          className="bg-green-500 transition-all duration-500 ease-in-out" 
          style={{ width: `${awayPct}%` }}
          title={`Away: ${awayPct}%`}
        />
      </div>
    </div>
  );
}
