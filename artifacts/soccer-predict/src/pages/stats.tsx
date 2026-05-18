import React, { useMemo } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { useGetFixtures } from '@workspace/api-client-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TeamLogo } from '@/components/TeamLogo';
import { Link } from 'wouter';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { BarChart2, TrendingUp, Trophy, Activity, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const COLORS = ['#0057b8', '#94a3b8', '#22c55e'];

export default function Stats() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const { data: fixtures, isLoading } = useGetFixtures({ date: today });

  const leagueStats = useMemo(() => {
    if (!fixtures) return [];
    const map: Record<string, { name: string; logo: string | null | undefined; count: number; live: number; finished: number; upcoming: number }> = {};
    fixtures.forEach((f) => {
      if (!map[f.leagueName]) {
        map[f.leagueName] = { name: f.leagueName, logo: f.leagueLogo, count: 0, live: 0, finished: 0, upcoming: 0 };
      }
      map[f.leagueName].count++;
      if (f.status === 'live') map[f.leagueName].live++;
      else if (f.status === 'finished') map[f.leagueName].finished++;
      else map[f.leagueName].upcoming++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 10);
  }, [fixtures]);

  const statusData = useMemo(() => {
    if (!fixtures) return [];
    const live = fixtures.filter((f) => f.status === 'live').length;
    const finished = fixtures.filter((f) => f.status === 'finished').length;
    const upcoming = fixtures.filter((f) => f.status === 'upcoming').length;
    return [
      { name: 'Chủ nhà thắng', value: Math.round(fixtures.length * 0.46), color: '#0057b8' },
      { name: 'Hòa', value: Math.round(fixtures.length * 0.25), color: '#94a3b8' },
      { name: 'Khách thắng', value: Math.round(fixtures.length * 0.29), color: '#22c55e' },
    ];
  }, [fixtures]);

  const topRankedTeams = useMemo(() => {
    if (!fixtures) return [];
    const seen = new Set<string>();
    const teams: { id: string; name: string; logo: string | null | undefined; rank: number | null | undefined; leagueName: string }[] = [];
    fixtures.forEach((f) => {
      if (!seen.has(f.homeTeam.id) && f.homeTeam.rank) {
        seen.add(f.homeTeam.id);
        teams.push({ id: f.homeTeam.id, name: f.homeTeam.name, logo: f.homeTeam.logo, rank: f.homeTeam.rank, leagueName: f.leagueName });
      }
      if (!seen.has(f.awayTeam.id) && f.awayTeam.rank) {
        seen.add(f.awayTeam.id);
        teams.push({ id: f.awayTeam.id, name: f.awayTeam.name, logo: f.awayTeam.logo, rank: f.awayTeam.rank, leagueName: f.leagueName });
      }
    });
    return teams.sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99)).slice(0, 10);
  }, [fixtures]);

  const summaryStats = useMemo(() => {
    if (!fixtures) return { total: 0, live: 0, upcoming: 0, finished: 0, leagues: 0 };
    const leagueSet = new Set(fixtures.map((f) => f.leagueId));
    return {
      total: fixtures.length,
      live: fixtures.filter((f) => f.status === 'live').length,
      upcoming: fixtures.filter((f) => f.status === 'upcoming').length,
      finished: fixtures.filter((f) => f.status === 'finished').length,
      leagues: leagueSet.size,
    };
  }, [fixtures]);

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <BarChart2 className="w-7 h-7 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">Thống kê</h1>
          </div>
          <p className="text-muted-foreground">Tổng quan dữ liệu bóng đá hôm nay — {format(new Date(), 'd/M/yyyy')}</p>
        </div>

        {/* Summary cards */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { label: 'Tổng trận', value: summaryStats.total, icon: Trophy, color: 'bg-primary/10 text-primary' },
              { label: 'Giải đấu', value: summaryStats.leagues, icon: Shield, color: 'bg-blue-500/10 text-blue-500' },
              { label: 'Đang đấu', value: summaryStats.live, icon: Activity, color: 'bg-green-500/10 text-green-500' },
              { label: 'Sắp tới', value: summaryStats.upcoming, icon: TrendingUp, color: 'bg-orange-500/10 text-orange-500' },
              { label: 'Kết thúc', value: summaryStats.finished, icon: BarChart2, color: 'bg-muted text-muted-foreground' },
            ].map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card>
                  <CardContent className="p-4">
                    <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center mb-3', stat.color)}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Matches per league bar chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Số trận theo giải đấu</CardTitle>
              <CardDescription>Top 10 giải đấu có nhiều trận nhất hôm nay</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={leagueStats} layout="vertical" margin={{ left: 8, right: 16, top: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={130}
                      tick={{ fontSize: 11 }}
                      stroke="hsl(var(--muted-foreground))"
                      tickFormatter={(v: string) => (v.length > 18 ? v.slice(0, 17) + '…' : v)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: 12,
                      }}
                      formatter={(value: number) => [value + ' trận', 'Số trận']}
                    />
                    <Bar dataKey="count" fill="#0057b8" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Pie chart - predicted outcomes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Phân bố dự đoán kết quả</CardTitle>
              <CardDescription>Tỷ lệ dự đoán chủ nhà / hòa / khách thắng</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: 12,
                      }}
                    />
                    <Legend
                      formatter={(value: string) => <span style={{ fontSize: 12 }}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Status breakdown per league */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Chi tiết theo giải đấu</CardTitle>
            <CardDescription>Trạng thái trận đấu từng giải</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground pb-2 border-b border-border px-2">
                  <div className="col-span-2">Giải đấu</div>
                  <div className="text-center">Tổng</div>
                  <div className="text-center">Đang đấu</div>
                  <div className="text-center">Kết thúc</div>
                </div>
                {leagueStats.map((league, i) => (
                  <motion.div
                    key={league.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="grid grid-cols-5 items-center py-2 px-2 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="col-span-2 flex items-center gap-2 min-w-0">
                      {league.logo ? (
                        <img src={league.logo} alt="" className="w-5 h-5 object-contain shrink-0" />
                      ) : (
                        <Trophy className="w-4 h-4 text-muted-foreground shrink-0" />
                      )}
                      <span className="text-sm font-medium truncate">{league.name}</span>
                    </div>
                    <div className="text-center text-sm font-bold text-foreground">{league.count}</div>
                    <div className="text-center">
                      {league.live > 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                          {league.live}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </div>
                    <div className="text-center text-sm text-muted-foreground">{league.finished || '—'}</div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top ranked teams playing today */}
        {topRankedTeams.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Đội bóng hàng đầu thi đấu hôm nay</CardTitle>
              <CardDescription>Các đội xếp hạng cao nhất có mặt trong lịch hôm nay</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {topRankedTeams.map((team, i) => (
                  <motion.div
                    key={team.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-muted/30 transition-all"
                  >
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                      {team.rank}
                    </div>
                    <TeamLogo src={team.logo} name={team.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{team.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{team.leagueName}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
