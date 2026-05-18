import React, { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { useGetFixtures } from '@workspace/api-client-react';
import { FixtureCard } from '@/components/FixtureCard';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { format, addDays } from 'date-fns';
import { Trophy } from 'lucide-react';
import { useLocation } from 'wouter';

export default function Home() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const leagueId = searchParams.get('league');

  const [dateFilter, setDateFilter] = useState('today');

  const getDateStr = (filter: string) => {
    const today = new Date();
    if (filter === 'tomorrow') return format(addDays(today, 1), 'yyyy-MM-dd');
    return format(today, 'yyyy-MM-dd');
  };

  const { data: fixtures, isLoading } = useGetFixtures({
    date: dateFilter === 'today' || dateFilter === 'tomorrow' ? getDateStr(dateFilter) : undefined,
    league: leagueId || undefined
  });

  // Group fixtures by league
  const groupedFixtures = React.useMemo(() => {
    if (!fixtures) return {};
    
    return fixtures.reduce((acc, fixture) => {
      if (!acc[fixture.leagueName]) {
        acc[fixture.leagueName] = {
          leagueId: fixture.leagueId,
          leagueName: fixture.leagueName,
          leagueLogo: fixture.leagueLogo,
          fixtures: []
        };
      }
      acc[fixture.leagueName].fixtures.push(fixture);
      return acc;
    }, {} as Record<string, { leagueId: string; leagueName: string; leagueLogo?: string | null; fixtures: typeof fixtures }>);
  }, [fixtures]);

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Lịch thi đấu & Dự đoán</h1>
            <p className="text-muted-foreground mt-1">Cập nhật dữ liệu phân tích và tỷ lệ thắng mới nhất</p>
          </div>
          
          <Tabs value={dateFilter} onValueChange={setDateFilter} className="w-full sm:w-auto">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="today">Hôm nay</TabsTrigger>
              <TabsTrigger value="tomorrow">Ngày mai</TabsTrigger>
              <TabsTrigger value="all">Tất cả</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isLoading ? (
          <div className="space-y-8">
            {[1, 2].map(i => (
              <div key={i} className="space-y-4">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-6 h-6 rounded-full" />
                  <Skeleton className="w-48 h-6" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Skeleton className="h-32 rounded-xl" />
                  <Skeleton className="h-32 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : Object.keys(groupedFixtures).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-card rounded-xl border border-border">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Trophy className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">Không có trận đấu</h3>
            <p className="text-muted-foreground max-w-md">
              Không tìm thấy trận đấu nào cho bộ lọc hiện tại. Vui lòng thử ngày khác hoặc bỏ lọc giải đấu.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.values(groupedFixtures).map((group) => (
              <div key={group.leagueName} className="space-y-4">
                <div className="flex items-center gap-3 pb-2 border-b border-border">
                  {group.leagueLogo ? (
                    <img src={group.leagueLogo} alt={group.leagueName} className="w-6 h-6 object-contain" />
                  ) : (
                    <Trophy className="w-5 h-5 text-primary" />
                  )}
                  <h2 className="text-lg font-bold text-foreground">{group.leagueName}</h2>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {group.fixtures.map(fixture => (
                    <FixtureCard key={fixture.id} fixture={fixture} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
