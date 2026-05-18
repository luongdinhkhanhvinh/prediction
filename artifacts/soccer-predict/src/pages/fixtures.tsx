import React, { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { useGetFixtures, useGetLeagues } from '@workspace/api-client-react';
import { FixtureCard } from '@/components/FixtureCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { format, addDays } from 'date-fns';
import { vi } from 'date-fns/locale';
import { CalendarDays, Search, ChevronLeft, ChevronRight, Trophy } from 'lucide-react';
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

  const selectedDate = addDays(new Date(), dayOffset);
  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const displayDate = format(selectedDate, "EEEE, d MMMM yyyy", { locale: vi });

  const { data: fixtures, isLoading } = useGetFixtures({ date: dateStr, league: selectedLeague || undefined });
  const { data: leagues } = useGetLeagues();

  const filtered = React.useMemo(() => {
    if (!fixtures) return [];
    if (!search.trim()) return fixtures;
    const q = search.toLowerCase();
    return fixtures.filter(
      (f) => f.homeTeam.name.toLowerCase().includes(q) || f.awayTeam.name.toLowerCase().includes(q) || f.leagueName.toLowerCase().includes(q)
    );
  }, [fixtures, search]);

  const grouped = React.useMemo(() => {
    return filtered.reduce(
      (acc, f) => {
        if (!acc[f.leagueName]) acc[f.leagueName] = { leagueName: f.leagueName, leagueLogo: f.leagueLogo, fixtures: [] };
        acc[f.leagueName].fixtures.push(f);
        return acc;
      },
      {} as Record<string, { leagueName: string; leagueLogo: string | null | undefined; fixtures: typeof filtered }>
    );
  }, [filtered]);

  const statusCounts = React.useMemo(() => {
    if (!fixtures) return { live: 0, upcoming: 0, finished: 0 };
    return fixtures.reduce((acc, f) => {
      if (f.status === 'live') acc.live++;
      else if (f.status === 'upcoming') acc.upcoming++;
      else acc.finished++;
      return acc;
    }, { live: 0, upcoming: 0, finished: 0 });
  }, [fixtures]);

  return (
    <MainLayout>
      <div className="space-y-4 pt-4">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-primary" /> Lịch thi đấu
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5 capitalize">{displayDate}</p>
        </div>

        {/* Date row */}
        <div className="flex items-center gap-2">
          <button onClick={() => setDayOffset((d) => d - 1)} className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors shrink-0">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex gap-1.5 flex-1 overflow-x-auto scrollbar-hide">
            {DATE_TABS.map((tab) => (
              <button
                key={tab.offset}
                onClick={() => setDayOffset(tab.offset)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all',
                  dayOffset === tab.offset ? 'bg-primary text-white' : 'bg-white border border-border text-muted-foreground hover:border-primary/40'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button onClick={() => setDayOffset((d) => d + 1)} className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors shrink-0">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Status summary */}
        <div className="flex gap-2 flex-wrap">
          {statusCounts.live > 0 && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />{statusCounts.live} Đang đấu
            </span>
          )}
          {statusCounts.upcoming > 0 && (
            <span className="text-xs font-semibold text-primary bg-primary/5 border border-primary/20 px-2.5 py-1 rounded-full">{statusCounts.upcoming} Sắp tới</span>
          )}
          {statusCounts.finished > 0 && (
            <span className="text-xs font-semibold text-muted-foreground bg-muted border border-border px-2.5 py-1 rounded-full">{statusCounts.finished} Kết thúc</span>
          )}
          <span className="text-xs font-semibold text-muted-foreground bg-muted border border-border px-2.5 py-1 rounded-full ml-auto">{filtered.length} trận</span>
        </div>

        <div className="flex gap-4">
          {/* League sidebar */}
          <div className="hidden sm:block w-44 shrink-0 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1 mb-2">Giải đấu</p>
            <button
              onClick={() => setSelectedLeague(null)}
              className={cn('w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors',
                !selectedLeague ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted')}
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" /> Tất cả
            </button>
            {leagues?.map((l) => (
              <button
                key={l.id}
                onClick={() => setSelectedLeague(l.id === selectedLeague ? null : l.id)}
                className={cn('w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors',
                  selectedLeague === l.id ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted')}
              >
                {l.logo ? <img src={l.logo} alt="" className="w-3.5 h-3.5 object-contain shrink-0" /> : <Trophy className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{l.name}</span>
              </button>
            ))}
          </div>

          {/* Main */}
          <div className="flex-1 space-y-5 min-w-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input className="pl-9 rounded-xl" placeholder="Tìm đội bóng..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 gap-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div>
            ) : Object.keys(grouped).length === 0 ? (
              <div className="flex flex-col items-center py-20 gap-3 text-center">
                <CalendarDays className="w-10 h-10 text-muted-foreground/30" />
                <p className="font-semibold text-muted-foreground">Không có trận đấu</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div key={dateStr + selectedLeague} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                  {Object.values(grouped).map((group) => (
                    <section key={group.leagueName} className="space-y-3">
                      <div className="flex items-center gap-2">
                        {group.leagueLogo ? <img src={group.leagueLogo} alt="" className="w-4 h-4 object-contain" /> : <Trophy className="w-3.5 h-3.5 text-muted-foreground" />}
                        <h2 className="text-xs font-bold text-foreground">{group.leagueName}</h2>
                        <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">{group.fixtures.length}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {group.fixtures.map((f) => <FixtureCard key={f.id} fixture={f} />)}
                      </div>
                    </section>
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
