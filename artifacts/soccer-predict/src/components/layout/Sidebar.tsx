import React from 'react';
import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { useGetLeagues } from '@workspace/api-client-react';
import { Trophy, Home, CalendarDays, Activity, BarChart2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export function Sidebar({ className }: { className?: string }) {
  const [location] = useLocation();
  const { data: leagues, isLoading } = useGetLeagues();

  const navItems = [
    { label: 'Trang chủ', href: '/', icon: Home },
    { label: 'Lịch thi đấu', href: '/fixtures', icon: CalendarDays },
    { label: 'Dự đoán', href: '/predictions', icon: Activity },
    { label: 'Thống kê', href: '/stats', icon: BarChart2 },
  ];

  return (
    <aside className={cn("flex flex-col bg-sidebar text-sidebar-foreground w-64 min-h-[100dvh] border-r border-sidebar-border shrink-0", className)}>
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
            W
          </div>
          <span className="text-xl font-bold tracking-tight text-sidebar-foreground">WinFast</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-6">
        <div className="px-4 mb-6">
          <p className="text-xs uppercase tracking-wider text-sidebar-foreground/50 font-semibold mb-3 px-2">Menu</p>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer",
                  location === item.href 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                )}>
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </div>
              </Link>
            ))}
          </nav>
        </div>

        <div className="px-4">
          <p className="text-xs uppercase tracking-wider text-sidebar-foreground/50 font-semibold mb-3 px-2">Giải đấu hàng đầu</p>
          <div className="space-y-1">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2">
                  <Skeleton className="w-5 h-5 rounded-full bg-sidebar-accent/50" />
                  <Skeleton className="h-4 w-32 bg-sidebar-accent/50 rounded" />
                </div>
              ))
            ) : (
              leagues?.map((league) => (
                <Link key={league.id} href={`/?league=${league.id}`}>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground">
                    {league.logo ? (
                      <img src={league.logo} alt={league.name} className="w-5 h-5 object-contain" />
                    ) : (
                      <Trophy className="w-4 h-4" />
                    )}
                    <span className="truncate">{league.name}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
