import React, { useState } from 'react';
import { useGetFixturePrediction, getGetFixturePredictionQueryKey } from '@workspace/api-client-react';
import { Fixture } from '@workspace/api-client-react/src/generated/api.schemas';
import { TeamLogo } from './TeamLogo';
import { AnalysisModal } from './AnalysisModal';
import { cn } from '@/lib/utils';

interface FixtureCardProps {
  fixture: Fixture & { homeScore?: number; guestScore?: number };
}

const STATUS_LABEL: Record<string, string> = {
  live: 'TRỰC TIẾP',
  upcoming: 'Sắp tới',
  finished: 'KT',
  unknown: '',
};

export function FixtureCard({ fixture }: FixtureCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const isLive = fixture.status === 'live';
  const isFinished = fixture.status === 'finished';

  const { data: prediction } = useGetFixturePrediction(fixture.id, {
    query: {
      enabled: !!fixture.id,
      queryKey: getGetFixturePredictionQueryKey(fixture.id),
    },
  });

  const homePct = prediction?.homeWinPct ?? 0;
  const drawPct = prediction?.drawPct ?? 0;
  const awayPct = prediction?.awayWinPct ?? 0;
  const total = homePct + drawPct + awayPct || 1;

  return (
    <>
      <div
        onClick={() => setModalOpen(true)}
        data-testid={`card-fixture-${fixture.id}`}
        className={cn(
          'bg-white rounded-2xl border cursor-pointer select-none transition-all duration-150 overflow-hidden',
          'hover:shadow-md hover:-translate-y-px active:scale-[0.99]',
          isLive ? 'border-green-400/60 shadow-green-100 shadow-sm' : 'border-border'
        )}
      >
        {/* Live / time strip */}
        <div className={cn(
          'flex items-center justify-between px-3 py-1.5 text-xs font-semibold',
          isLive ? 'bg-green-500 text-white' : 'bg-muted/60 text-muted-foreground'
        )}>
          <span className="flex items-center gap-1.5">
            {isLive && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
            {STATUS_LABEL[fixture.status] || fixture.status}
          </span>
          <span className={isLive ? 'text-white/80' : ''}>{fixture.matchTime}</span>
        </div>

        {/* Teams row */}
        <div className="px-4 py-3 flex items-center gap-3">
          {/* Home */}
          <div className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
            <TeamLogo src={fixture.homeTeam.logo} name={fixture.homeTeam.name} size="md" />
            <span className="text-xs font-semibold text-center text-foreground line-clamp-1 w-full text-center leading-tight">
              {fixture.homeTeam.name}
            </span>
          </div>

          {/* Score / VS */}
          <div className="flex flex-col items-center shrink-0 w-14">
            {isFinished || isLive ? (
              <span className="text-xl font-black text-foreground tabular-nums">
                {(fixture as any).homeScore ?? 0}–{(fixture as any).guestScore ?? 0}
              </span>
            ) : (
              <span className="text-sm font-bold text-muted-foreground">VS</span>
            )}
            {fixture.homeTeam.rank && fixture.awayTeam.rank && (
              <div className="flex items-center gap-1 mt-1">
                <span className="text-[10px] text-muted-foreground font-medium">#{fixture.homeTeam.rank}</span>
                <span className="text-[10px] text-muted-foreground">·</span>
                <span className="text-[10px] text-muted-foreground font-medium">#{fixture.awayTeam.rank}</span>
              </div>
            )}
          </div>

          {/* Away */}
          <div className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
            <TeamLogo src={fixture.awayTeam.logo} name={fixture.awayTeam.name} size="md" />
            <span className="text-xs font-semibold text-center text-foreground line-clamp-1 w-full text-center leading-tight">
              {fixture.awayTeam.name}
            </span>
          </div>
        </div>

        {/* Win probability bar */}
        {prediction && (
          <div className="px-4 pb-3">
            <div className="flex rounded-full overflow-hidden h-1.5 w-full mb-1.5">
              <div className="bg-primary transition-all" style={{ width: `${(homePct / total) * 100}%` }} />
              <div className="bg-muted-foreground/30 transition-all" style={{ width: `${(drawPct / total) * 100}%` }} />
              <div className="bg-green-500 transition-all" style={{ width: `${(awayPct / total) * 100}%` }} />
            </div>
            <div className="flex justify-between text-[10px] font-semibold">
              <span className="text-primary">{homePct}%</span>
              <span className="text-muted-foreground">{drawPct}%</span>
              <span className="text-green-600">{awayPct}%</span>
            </div>
          </div>
        )}
      </div>

      <AnalysisModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        fixtureId={fixture.id}
        homeTeam={{ name: fixture.homeTeam.name, logo: fixture.homeTeam.logo }}
        awayTeam={{ name: fixture.awayTeam.name, logo: fixture.awayTeam.logo }}
        leagueName={fixture.leagueName}
      />
    </>
  );
}
