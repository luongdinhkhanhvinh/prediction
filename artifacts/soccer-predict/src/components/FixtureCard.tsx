import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Fixture } from '@workspace/api-client-react/src/generated/api.schemas';
import { TeamLogo } from './TeamLogo';
import { useGetFixturePrediction, getGetFixturePredictionQueryKey } from '@workspace/api-client-react';
import { Skeleton } from '@/components/ui/skeleton';
import { WinProbabilityBar } from './WinProbabilityBar';
import { AnalysisModal } from './AnalysisModal';

interface FixtureCardProps {
  fixture: Fixture;
}

export function FixtureCard({ fixture }: FixtureCardProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const { data: prediction, isLoading } = useGetFixturePrediction(fixture.id, {
    query: {
      enabled: !!fixture.id,
      queryKey: getGetFixturePredictionQueryKey(fixture.id),
    },
  });

  return (
    <>
      <Card
        className="hover-elevate transition-all border-border hover:border-primary/30 cursor-pointer overflow-hidden group"
        onClick={() => setModalOpen(true)}
        data-testid={`card-fixture-${fixture.id}`}
      >
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row h-full">
            {/* Time & Status */}
            <div className="bg-muted/30 p-4 flex sm:flex-col items-center justify-between sm:justify-center sm:w-24 border-b sm:border-b-0 sm:border-r border-border shrink-0">
              <span className="text-sm font-semibold text-foreground">{fixture.matchTime}</span>
              <span className="text-xs text-muted-foreground mt-1 px-2 py-0.5 rounded-full bg-background border border-border">
                {fixture.status}
              </span>
            </div>

            {/* Teams */}
            <div className="flex-1 p-4 flex flex-col justify-center gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <TeamLogo src={fixture.homeTeam.logo} name={fixture.homeTeam.name} size="sm" />
                  <span className="font-semibold text-sm sm:text-base group-hover:text-primary transition-colors line-clamp-1">
                    {fixture.homeTeam.name}
                  </span>
                </div>
                <div className="px-3 py-1 bg-muted/50 rounded text-sm font-bold mx-2">VS</div>
                <div className="flex items-center gap-3 flex-1 justify-end">
                  <span className="font-semibold text-sm sm:text-base group-hover:text-primary transition-colors line-clamp-1 text-right">
                    {fixture.awayTeam.name}
                  </span>
                  <TeamLogo src={fixture.awayTeam.logo} name={fixture.awayTeam.name} size="sm" />
                </div>
              </div>

              {/* Prediction Bar */}
              <div className="mt-1">
                {isLoading ? (
                  <Skeleton className="h-2 w-full rounded-full" />
                ) : prediction ? (
                  <WinProbabilityBar
                    homePct={prediction.homeWinPct}
                    drawPct={prediction.drawPct}
                    awayPct={prediction.awayWinPct}
                  />
                ) : (
                  <div className="h-2 w-full rounded-full bg-muted" />
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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
