import React, { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { LeagueFilterBar } from '@/components/layout/TopNav';
import { useGetFixtures } from '@workspace/api-client-react';
import { FixtureCard } from '@/components/FixtureCard';
import { Skeleton } from '@/components/ui/skeleton';
import { format, addDays } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Trophy, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const DATE_OPTS = [
  { label: 'Hôm qua', offset: -1 },
  { label: 'Hôm nay', offset: 0 },
  { label: 'Ngày mai', offset: 1 },
  { label: 'Ngày kia', offset: 2 },
];

export default function Home() {
  const searchParams = new URLSearchParams(window.location.search);
  const leagueId = searchParams.get('league');
  const [dayOffset, setDayOffset] = useState(0);

  const selectedDate = addDays(new Date(), dayOffset);
  const dateStr = format(selectedDate, 'yyyy-MM-dd');

  const { data: fixtures, isLoading } = useGetFixtures({
    date: dateStr,
    league: leagueId || undefined,
  });

  const liveFixtures = fixtures?.filter((f) => f.status === 'live') ?? [];

  const grouped = React.useMemo(() => {
    if (!fixtures) return {};
    return fixtures
      .filter((f) => f.status !== 'live')
      .reduce(
        (acc, f) => {
          if (!acc[f.leagueName]) {
            acc[f.leagueName] = { leagueName: f.leagueName, leagueLogo: f.leagueLogo, fixtures: [] };
          }
          acc[f.leagueName].fixtures.push(f);
          return acc;
        },
        {} as Record<string, { leagueName: string; leagueLogo: string | null | undefined; fixtures: typeof fixtures }>
      );
  }, [fixtures]);

  return (
    <MainLayout>
      <LeagueFilterBar />

      {/* Date pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 pt-4 scrollbar-hide -mx-4 px-4">
        {DATE_OPTS.map((opt) => (
          <button
            key={opt.offset}
            onClick={() => setDayOffset(opt.offset)}
            data-testid={`btn-day-${opt.offset}`}
            className={cn(
              'px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-all',
              dayOffset === opt.offset
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white border border-border text-muted-foreground hover:border-primary/40'
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-6">
        {isLoading ? (
          <div className="space-y-6">
            <div className="space-y-3">
              <Skeleton className="h-5 w-32 rounded-full" />
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Live section */}
            {liveFixtures.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <h2 className="text-sm font-black uppercase tracking-wider text-green-600">Đang thi đấu</h2>
                  <span className="text-xs font-bold text-green-500 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">{liveFixtures.length}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {liveFixtures.map((f, i) => (
                    <motion.div key={f.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                      <FixtureCard fixture={f} />
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* Grouped matches */}
            {Object.keys(grouped).length === 0 && liveFixtures.length === 0 ? (
              <div className="flex flex-col items-center py-20 gap-4 text-center">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <Trophy className="w-7 h-7 text-muted-foreground" />
                </div>
                <p className="font-semibold text-foreground">Không có trận đấu</p>
                <p className="text-sm text-muted-foreground">Thử chọn ngày khác hoặc bỏ lọc giải</p>
              </div>
            ) : (
              Object.values(grouped).map((group, gi) => (
                <section key={group.leagueName} className="space-y-3">
                  <div className="flex items-center gap-2">
                    {group.leagueLogo ? (
                      <img src={group.leagueLogo} alt="" className="w-5 h-5 object-contain" />
                    ) : (
                      <Trophy className="w-4 h-4 text-muted-foreground" />
                    )}
                    <h2 className="text-sm font-bold text-foreground">{group.leagueName}</h2>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{group.fixtures.length}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {group.fixtures.map((f, i) => (
                      <motion.div key={f.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (gi * 0.02) + (i * 0.04) }}>
                        <FixtureCard fixture={f} />
                      </motion.div>
                    ))}
                  </div>
                </section>
              ))
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}
