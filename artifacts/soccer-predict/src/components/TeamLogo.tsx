import React, { useState } from 'react';
import { cn } from "@/lib/utils";

interface TeamLogoProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function TeamLogo({ src, name, size = 'md', className, ...props }: TeamLogoProps) {
  const [error, setError] = useState(false);

  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  const initial = name ? name.charAt(0).toUpperCase() : '?';

  if (!src || error) {
    return (
      <div 
        className={cn(
          "rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold border border-primary/20 shrink-0",
          sizeClasses[size],
          className
        )}
      >
        {initial}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} logo`}
      className={cn("object-contain shrink-0", sizeClasses[size], className)}
      onError={() => setError(true)}
      {...props}
    />
  );
}
