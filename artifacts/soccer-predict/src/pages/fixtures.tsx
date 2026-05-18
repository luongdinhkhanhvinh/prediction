import React, { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { useGetFixtures, useGetLeagues } from '@workspace/api-client-react';
import { FixtureCard } from '@/components/FixtureCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format, addDays, subDays, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';
import { CalendarDays, Search, ChevronLeft, ChevronRight, Trophy, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DATE_TABS = [
  { label: 'Hôm qua', offset: -1 },
  { label: 'Hôm nay', offset: 0 },
  { label: 'Ngày mai', offset: 1 },
  { label: 'Ngày kia', offset: 2 },
];

export default function Fixtures() {
  const [dayOffset, setDayOffset] = useState(0);
  const [selectedLeague, setSelectedLeague] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const baseDate = new Date();
  const selectedDate = addDays(baseDate, dayOffset);
  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const displayDate = format(selectedDate, "EEEE, d MMMM yyyy", { locale: vi });

  const { data: fixtures, isLoading } = useGetFixtures({
    date: dateStr,
    league: selectedLeague || undefined,
  });

  const { data: leagues, isLoading: isLoadingLeagues } = useGetLeagues();

  const filtered = React.useMemo(() => {
    if (!fixtures) return [];
    if (!search.trim()) return fixtures;
    const q = search.toLowerCase();
    return fixtures.filter(
      (f) =>
        f.homeTeam.name.toLowerCase().includes(q) ||
        f.awayTeam.name.toLowerCase().includes(q) ||
        f.leagueName.toLowerCase().includes(q)
    );
  }, [fixtures, search]);

  const grouped = React.useMemo(() => {
    return filtered.reduce(
      (acc, fixture) => {
        if (!acc[fixture.leagueName]) {
          acc[fixture.leagueName] = { leagueName: fixture.leagueName, leagueLogo: fixture.leagueLogo, fixtures: [] };
        }
        acc[fixture.leagueName].fixtures.push(fixture);
        return acc;
      },
      {} as Record<string, { leagueName: string; leagueLogo: string | null | undefined; fixtures: typeof filtered }>
    );
  }, [filtered]);

  const statusCounts = React.useMemo(() => {
    if (!fixtures) return { live: 0, upcoming: 0, finished: 0 };
    return fixtures.reduce(
      (acc, f) => {
        if (f.status === 'live') acc.live++;
        else if (f.status === 'upcoming') acc.upcoming++;
        else if (f.status === 'finished') acc.finished++;
        return acc;
      },
      { live: 0, upcoming: 0, finished: 0 }
    );
  }, [fixtures]);

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <CalendarDays className="w-7 h-7 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">Lịch thi đấu</h1>
          </div>
          <p className="text-muted-foreground capitalize">{displayDate}</p>
        </div>

        {/* Date navigation */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setDayOffset((d) => d - 1)} data-testid="btn-prev-day">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="flex gap-1 flex-1 overflow-x-auto pb-1">
            {DATE_TABS.map((tab) => (
              <button
                key={tab.offset}
                onClick={() => setDayOffset(tab.offset)}
                data-testid={`btn-date-${tab.offset}`}
                className={cn(
                  'px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0',
                  dayOffset === tab.offset
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/70'
                )}
              >
                {tab.label}
              </button>
            ))}
            {![...DATE_TABS.map((t) => t.offset)].includes(dayOffset) && (
              <button
                className="px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground whitespace-nowrap flex-shrink-0"
                data-testid="btn-date-custom"
              >
                {format(selectedDate, 'd/M')}
              </button>
            )}
          </div>
          <Button variant="outline" size="icon" onClick={() => setDayOffset((d) => d + 1)} data-testid="btn-next-day">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Stats row */}
        <div className="flex gap-3 flex-wrap">
          {statusCounts.live > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/30">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium text-green-600">{statusCounts.live} Đang thi đấu</span>
            </div>
          )}
          {statusCounts.upcoming > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30">
              <span className="text-sm font-medium text-blue-600">{statusCounts.upcoming} Sắp diễn ra</span>
            </div>
          )}
          {statusCounts.finished > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted border border-border">
              <span className="text-sm font-medium text-muted-foreground">{statusCounts.finished} Đã kết thúc</span>
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted border border-border ml-auto">
            <span className="text-sm font-medium text-muted-foreground">{filtered.length} trận</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters sidebar */}
          <div className="lg:w-56 shrink-0 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Tìm đội bóng..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="input-search-fixtures"
              />
            </div>

            {/* League filter */}
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Giải đấu
              </p>
              <button
                onClick={() => setSelectedLeague(null)}
                data-testid="btn-league-all"
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left',
                  !selectedLeague ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'
                )}
              >
                <Trophy className="w-4 h-4 shrink-0" />
                Tất cả giải
              </button>
              {isLoadingLeagues
                ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-8 w-full rounded-md" />)
                : leagues?.map((league) => (
                    <button
                      key={league.id}
                      onClick={() => setSelectedLeague(league.id === selectedLeague ? null : league.id)}
                      data-testid={`btn-league-${league.id}`}
                      className={cn(
                        'w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left',
                        selectedLeague === league.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'
                      )}
                    >
                      {league.logo ? (
                        <img src={league.logo} alt="" className="w-4 h-4 object-contain shrink-0" />
                      ) : (
                        <Trophy className="w-4 h-4 shrink-0" />
                      )}
                      <span className="truncate">{league.name}</span>
                    </button>
                  ))}
            </div>
          </div>

          {/* Main content */}
          <div className="flex-1 space-y-6 min-w-0">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-xl" />
                ))}
              </div>
            ) : Object.keys(grouped).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
                <CalendarDays className="w-12 h-12 text-muted-foreground/30" />
                <p className="text-muted-foreground font-medium">Không có trận đấu nào</p>
                <p className="text-sm text-muted-foreground/70">Thử chọn ngày khác hoặc giải đấu khác</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={dateStr + selectedLeague}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {Object.values(grouped).map((group) => (
                    <div key={group.leagueName} className="space-y-2">
                      <div className="flex items-center gap-2 py-1">
                        {group.leagueLogo ? (
                          <img src={group.leagueLogo} alt="" className="w-5 h-5 object-contain" />
                        ) : (
                          <Trophy className="w-4 h-4 text-muted-foreground" />
                        )}
                        <h2 className="font-semibold text-sm text-foreground">{group.leagueName}</h2>
                        <Badge variant="secondary" className="text-xs">{group.fixtures.length}</Badge>
                      </div>
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                        {group.fixtures.map((fixture) => (
                          <FixtureCard key={fixture.id} fixture={fixture} />
                        ))}
                      </div>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
