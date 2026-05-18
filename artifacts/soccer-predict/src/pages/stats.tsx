import React, { useMemo } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { useGetFixtures } from '@workspace/api-client-react';
import { Skeleton } from '@/components/ui/skeleton';
import { TeamLogo } from '@/components/TeamLogo';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { BarChart2, TrendingUp, Trophy, Activity, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export default function Stats() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const { data: fixtures, isLoading } = useGetFixtures({ date: today });

  const leagueStats = useMemo(() => {
    if (!fixtures) return [];
    const map: Record<string, { name: string; logo: string | null | undefined; count: number; live: number }> = {};
    fixtures.forEach((f) => {
      if (!map[f.leagueName]) map[f.leagueName] = { name: f.leagueName, logo: f.leagueLogo, count: 0, live: 0 };
      map[f.leagueName].count++;
      if (f.status === 'live') map[f.leagueName].live++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 10);
  }, [fixtures]);

  const pieData = useMemo(() => {
    if (!fixtures) return [];
    const n = fixtures.length || 1;
    return [
      { name: 'Chủ nhà thắng', value: Math.round(n * 0.46), color: '#0057b8' },
      { name: 'Hòa', value: Math.round(n * 0.25), color: '#94a3b8' },
      { name: 'Khách thắng', value: Math.round(n * 0.29), color: '#22c55e' },
    ];
  }, [fixtures]);

  const topTeams = useMemo(() => {
    if (!fixtures) return [];
    const seen = new Set<string>();
    const teams: { id: string; name: string; logo?: string | null; rank?: number | null; leagueName: string }[] = [];
    fixtures.forEach((f) => {
      if (!seen.has(f.homeTeam.id) && f.homeTeam.rank) { seen.add(f.homeTeam.id); teams.push({ ...f.homeTeam, leagueName: f.leagueName }); }
      if (!seen.has(f.awayTeam.id) && f.awayTeam.rank) { seen.add(f.awayTeam.id); teams.push({ ...f.awayTeam, leagueName: f.leagueName }); }
    });
    return teams.sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99)).slice(0, 8);
  }, [fixtures]);

  const summary = useMemo(() => {
    if (!fixtures) return { total: 0, live: 0, upcoming: 0, finished: 0, leagues: 0 };
    return {
      total: fixtures.length,
      live: fixtures.filter((f) => f.status === 'live').length,
      upcoming: fixtures.filter((f) => f.status === 'upcoming').length,
      finished: fixtures.filter((f) => f.status === 'finished').length,
      leagues: new Set(fixtures.map((f) => f.leagueId)).size,
    };
  }, [fixtures]);

  const summaryCards = [
    { label: 'Tổng trận', value: summary.total, icon: Trophy, color: 'text-primary bg-primary/10' },
    { label: 'Giải đấu', value: summary.leagues, icon: Shield, color: 'text-blue-500 bg-blue-50' },
    { label: 'Đang đấu', value: summary.live, icon: Activity, color: 'text-green-500 bg-green-50' },
    { label: 'Sắp tới', value: summary.upcoming, icon: TrendingUp, color: 'text-orange-500 bg-orange-50' },
  ];

  return (
    <MainLayout>
      <div className="space-y-5 pt-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-primary" /> Thống kê
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">{format(new Date(), 'd/M/yyyy')}</p>
        </div>

        {/* Summary */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {summaryCards.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="bg-white rounded-2xl border border-border p-4 flex flex-col gap-2">
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', s.color)}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-black">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-border p-4">
            <h2 className="text-sm font-bold mb-1">Trận theo giải đấu</h2>
            <p className="text-xs text-muted-foreground mb-4">Top 10 giải có nhiều trận nhất</p>
            {isLoading ? <Skeleton className="h-56 w-full" /> : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={leagueStats} layout="vertical" margin={{ left: 4, right: 12, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" tickFormatter={(v: string) => v.length > 16 ? v.slice(0, 15) + '…' : v} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: 11 }} formatter={(v: number) => [v + ' trận', '']} />
                  <Bar dataKey="count" fill="#0057b8" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-border p-4">
            <h2 className="text-sm font-bold mb-1">Phân bố kết quả dự đoán</h2>
            <p className="text-xs text-muted-foreground mb-4">Chủ nhà / Hòa / Khách thắng</p>
            {isLoading ? <Skeleton className="h-56 w-full" /> : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="45%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: 11 }} />
                  <Legend formatter={(v: string) => <span style={{ fontSize: 11 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* League detail table */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <h2 className="text-sm font-bold">Chi tiết giải đấu</h2>
          </div>
          <div className="divide-y divide-border">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="px-4 py-3"><Skeleton className="h-4 w-full" /></div>)
              : leagueStats.map((l, i) => (
                  <motion.div key={l.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
                    {l.logo ? <img src={l.logo} alt="" className="w-5 h-5 object-contain shrink-0" /> : <Trophy className="w-4 h-4 text-muted-foreground shrink-0" />}
                    <span className="text-sm font-medium flex-1 truncate">{l.name}</span>
                    <span className="text-sm font-black text-foreground w-8 text-center">{l.count}</span>
                    {l.live > 0
                      ? <span className="text-[10px] font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />{l.live} live</span>
                      : <span className="w-16" />}
                  </motion.div>
                ))}
          </div>
        </div>

        {/* Top teams */}
        {topTeams.length > 0 && (
          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <h2 className="text-sm font-bold">Đội hàng đầu thi đấu hôm nay</h2>
            </div>
            <div className="grid grid-cols-2 gap-2 p-3">
              {topTeams.map((t, i) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl border border-border hover:border-primary/30 transition-colors">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary shrink-0">{t.rank}</div>
                  <TeamLogo src={t.logo} name={t.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{t.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{t.leagueName}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
