import React from 'react';
import { cn } from "@/lib/utils";

interface FormBadgeProps {
  result: string; // W, D, L
  className?: string;
}

export function FormBadge({ result, className }: FormBadgeProps) {
  const isWin = result.toUpperCase() === 'W';
  const isDraw = result.toUpperCase() === 'D';
  const isLoss = result.toUpperCase() === 'L';

  return (
    <span 
      className={cn(
        "flex h-6 w-6 items-center justify-center rounded-sm text-xs font-bold text-white shadow-sm",
        isWin ? "bg-green-500" : isDraw ? "bg-slate-400" : isLoss ? "bg-red-500" : "bg-muted text-muted-foreground",
        className
      )}
      title={isWin ? "Thắng" : isDraw ? "Hòa" : isLoss ? "Thua" : result}
    >
      {result.toUpperCase().substring(0, 1)}
    </span>
  );
}
