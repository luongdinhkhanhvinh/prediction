import React, { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { useGetFixtures, useGetFixturePrediction, getGetFixturePredictionQueryKey } from '@workspace/api-client-react';
import { Skeleton } from '@/components/ui/skeleton';
import { TeamLogo } from '@/components/TeamLogo';
import { WinProbabilityBar } from '@/components/WinProbabilityBar';
import { AnalysisModal } from '@/components/AnalysisModal';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Activity, Zap, Target, Shield, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const CONFIDENCE_STYLE: Record<string, string> = {
  High: 'bg-green-50 text-green-700 border-green-200',
  Medium: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Low: 'bg-red-50 text-red-600 border-red-200',
};
const CONFIDENCE_VI: Record<string, string> = { High: 'Cao', Medium: 'TB', Low: 'Thấp' };

function PredCard({ fixtureId, fixture }: {
  fixtureId: string;
  fixture: { homeTeam: { name: string; logo?: string | null }; awayTeam: { name: string; logo?: string | null }; matchTime: string; leagueName: string; leagueLogo?: string | null };
}) {
  const [modal, setModal] = useState(false);
  const { data: pred, isLoading } = useGetFixturePrediction(fixtureId, {
    query: { enabled: !!fixtureId, queryKey: getGetFixturePredictionQueryKey(fixtureId) },
  });

  if (isLoading) return <Skeleton className="h-28 rounded-2xl" />;
  if (!pred) return null;

  const winnerName = pred.recommendedBet === 'Home Win' ? fixture.homeTeam.name : pred.recommendedBet === 'Away Win' ? fixture.awayTeam.name : 'Hòa';

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={() => setModal(true)}
        className="bg-white rounded-2xl border border-border p-4 cursor-pointer hover:shadow-md hover:-translate-y-px transition-all"
        data-testid={`pred-card-${fixtureId}`}
      >
        {/* League + time */}
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-3">
          {fixture.leagueLogo && <img src={fixture.leagueLogo} alt="" className="w-3.5 h-3.5 object-contain" />}
          <span className="font-medium">{fixture.leagueName}</span>
          <span className="mx-1">·</span>
          <span>{fixture.matchTime}</span>
          <span className={cn('ml-auto border text-[10px] font-bold px-1.5 py-0.5 rounded-full', CONFIDENCE_STYLE[pred.confidence])}>
            {CONFIDENCE_VI[pred.confidence]}
          </span>
        </div>

        {/* Teams */}
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <TeamLogo src={fixture.homeTeam.logo} name={fixture.homeTeam.name} size="sm" />
            <span className="text-sm font-bold truncate">{fixture.homeTeam.name}</span>
          </div>
          <div className="flex flex-col items-center shrink-0">
            <span className="text-[10px] font-black text-primary">{pred.homeWinPct}%</span>
            <span className="text-[10px] text-muted-foreground">{pred.drawPct}%</span>
            <span className="text-[10px] font-black text-green-600">{pred.awayWinPct}%</span>
          </div>
          <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
            <span className="text-sm font-bold truncate text-right">{fixture.awayTeam.name}</span>
            <TeamLogo src={fixture.awayTeam.logo} name={fixture.awayTeam.name} size="sm" />
          </div>
        </div>

        <WinProbabilityBar homePct={pred.homeWinPct} drawPct={pred.drawPct} awayPct={pred.awayWinPct} />

        {/* Prediction chip */}
        <div className="mt-2.5 flex items-center gap-1.5">
          <Zap className="w-3 h-3 text-primary" />
          <span className="text-xs font-semibold text-primary">Dự đoán: {winnerName}</span>
        </div>
      </motion.div>

      <AnalysisModal
        open={modal}
        onClose={() => setModal(false)}
        fixtureId={fixtureId}
        homeTeam={fixture.homeTeam}
        awayTeam={fixture.awayTeam}
        leagueName={fixture.leagueName}
      />
    </>
  );
}

export default function Predictions() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const { data: fixtures, isLoading } = useGetFixtures({ date: today });

  const live = fixtures?.filter((f) => f.status === 'live').length ?? 0;
  const upcoming = fixtures?.filter((f) => f.status === 'upcoming').length ?? 0;
  const finished = fixtures?.filter((f) => f.status === 'finished').length ?? 0;

  return (
    <MainLayout>
      <div className="space-y-5 pt-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <Activity className="w-6 h-6 text-primary" /> Dự đoán hôm nay
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Phân tích tỷ lệ thắng từ dữ liệu thực tế</p>
        </div>

        {/* Summary row */}
        {!isLoading && fixtures && (
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: 'Tổng', value: fixtures.length, icon: Target, color: 'text-primary' },
              { label: 'Live', value: live, icon: Zap, color: 'text-green-500' },
              { label: 'Sắp tới', value: upcoming, icon: TrendingUp, color: 'text-blue-500' },
              { label: 'Kết thúc', value: finished, icon: Shield, color: 'text-muted-foreground' },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-2xl border border-border p-3 flex flex-col items-center gap-1">
                <s.icon className={cn('w-5 h-5', s.color)} />
                <span className="text-lg font-black">{s.value}</span>
                <span className="text-[10px] text-muted-foreground font-medium">{s.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* List */}
        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
        ) : !fixtures?.length ? (
          <div className="flex flex-col items-center py-20 gap-3 text-center">
            <Activity className="w-10 h-10 text-muted-foreground/30" />
            <p className="font-semibold text-muted-foreground">Không có dữ liệu dự đoán</p>
          </div>
        ) : (
          <div className="space-y-3">
            {fixtures.map((f) => (
              <PredCard key={f.id} fixtureId={f.id} fixture={{ homeTeam: { name: f.homeTeam.name, logo: f.homeTeam.logo }, awayTeam: { name: f.awayTeam.name, logo: f.awayTeam.logo }, matchTime: f.matchTime, leagueName: f.leagueName, leagueLogo: f.leagueLogo }} />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
