import React, { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { useGetFixtures, useGetFixturePrediction, getGetFixturePredictionQueryKey } from '@workspace/api-client-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TeamLogo } from '@/components/TeamLogo';
import { WinProbabilityBar } from '@/components/WinProbabilityBar';
import { Link } from 'wouter';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Activity, TrendingUp, Shield, Target, ChevronRight, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const CONFIDENCE_COLOR: Record<string, string> = {
  High: 'bg-green-500/10 text-green-600 border-green-500/30',
  Medium: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30',
  Low: 'bg-red-500/10 text-red-600 border-red-500/30',
};

const CONFIDENCE_LABEL: Record<string, string> = {
  High: 'Cao',
  Medium: 'Trung bình',
  Low: 'Thấp',
};

const BET_COLOR: Record<string, string> = {
  'Home Win': 'text-primary',
  'Away Win': 'text-green-600',
  Draw: 'text-muted-foreground',
};

function PredictionRow({ fixtureId, fixture }: { fixtureId: string; fixture: { homeTeam: { name: string; logo: string | null | undefined }; awayTeam: { name: string; logo: string | null | undefined }; matchTime: string; leagueName: string; leagueLogo: string | null | undefined } }) {
  const { data: prediction, isLoading } = useGetFixturePrediction(fixtureId, {
    query: { enabled: !!fixtureId, queryKey: getGetFixturePredictionQueryKey(fixtureId) },
  });

  if (isLoading) return <Skeleton className="h-24 w-full rounded-xl" />;
  if (!prediction) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Link href={`/fixture/${fixtureId}`}>
        <Card className="hover:border-primary/30 hover-elevate transition-all cursor-pointer group" data-testid={`card-prediction-${fixtureId}`}>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {/* Teams */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                  {fixture.leagueLogo && <img src={fixture.leagueLogo} alt="" className="w-4 h-4 object-contain" />}
                  <span>{fixture.leagueName}</span>
                  <span className="mx-1">·</span>
                  <span>{fixture.matchTime}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <TeamLogo src={fixture.homeTeam.logo} name={fixture.homeTeam.name} size="sm" />
                    <span className="font-semibold text-sm truncate group-hover:text-primary transition-colors">{fixture.homeTeam.name}</span>
                  </div>
                  <span className="text-xs font-bold text-muted-foreground shrink-0">VS</span>
                  <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
                    <span className="font-semibold text-sm truncate text-right group-hover:text-primary transition-colors">{fixture.awayTeam.name}</span>
                    <TeamLogo src={fixture.awayTeam.logo} name={fixture.awayTeam.name} size="sm" />
                  </div>
                </div>
                <div className="mt-3">
                  <WinProbabilityBar homePct={prediction.homeWinPct} drawPct={prediction.drawPct} awayPct={prediction.awayWinPct} />
                </div>
              </div>

              {/* Prediction badge */}
              <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2 shrink-0">
                <div className="flex items-center gap-2">
                  <Zap className="w-3 h-3 text-muted-foreground" />
                  <span className={cn('text-sm font-bold', BET_COLOR[prediction.recommendedBet] || 'text-foreground')}>
                    {prediction.recommendedBet === 'Home Win' ? fixture.homeTeam.name : prediction.recommendedBet === 'Away Win' ? fixture.awayTeam.name : 'Hòa'}
                  </span>
                </div>
                <Badge variant="outline" className={cn('text-xs', CONFIDENCE_COLOR[prediction.confidence] || '')}>
                  {CONFIDENCE_LABEL[prediction.confidence] || prediction.confidence}
                </Badge>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors hidden sm:block" />
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}

export default function Predictions() {
  const [confidenceFilter, setConfidenceFilter] = useState<string>('all');

  const today = format(new Date(), 'yyyy-MM-dd');
  const { data: fixtures, isLoading } = useGetFixtures({ date: today });

  const filters = [
    { value: 'all', label: 'Tất cả' },
    { value: 'High', label: 'Tin cậy cao' },
    { value: 'Medium', label: 'Trung bình' },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <Activity className="w-7 h-7 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">Dự đoán hôm nay</h1>
          </div>
          <p className="text-muted-foreground">Phân tích và dự đoán tỷ lệ thắng dựa trên dữ liệu thực tế</p>
        </div>

        {/* Summary cards */}
        {!isLoading && fixtures && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Tổng trận', value: fixtures.length, icon: Target, color: 'text-primary' },
              { label: 'Đang diễn ra', value: fixtures.filter((f) => f.status === 'live').length, icon: Zap, color: 'text-green-500' },
              { label: 'Sắp tới', value: fixtures.filter((f) => f.status === 'upcoming').length, icon: TrendingUp, color: 'text-blue-500' },
              { label: 'Đã kết thúc', value: fixtures.filter((f) => f.status === 'finished').length, icon: Shield, color: 'text-muted-foreground' },
            ].map((stat) => (
              <Card key={stat.label}>
                <CardContent className="p-4 flex items-center gap-3">
                  <stat.icon className={cn('w-8 h-8', stat.color)} />
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setConfidenceFilter(f.value)}
              data-testid={`btn-confidence-${f.value}`}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-colors border',
                confidenceFilter === f.value
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background text-muted-foreground border-border hover:border-primary/50'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Predictions list */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : !fixtures || fixtures.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
            <Activity className="w-12 h-12 text-muted-foreground/30" />
            <p className="text-muted-foreground font-medium">Không có dữ liệu dự đoán</p>
          </div>
        ) : (
          <div className="space-y-3">
            {fixtures.map((fixture) => (
              <PredictionRow
                key={fixture.id}
                fixtureId={fixture.id}
                fixture={{
                  homeTeam: { name: fixture.homeTeam.name, logo: fixture.homeTeam.logo },
                  awayTeam: { name: fixture.awayTeam.name, logo: fixture.awayTeam.logo },
                  matchTime: fixture.matchTime,
                  leagueName: fixture.leagueName,
                  leagueLogo: fixture.leagueLogo,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
