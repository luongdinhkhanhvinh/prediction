import React from 'react';
import { Lineup, Player } from '@workspace/api-client-react/src/generated/api.schemas';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface LineupPitchProps {
  homeLineup?: Lineup;
  awayLineup?: Lineup;
  homeTeamName: string;
  awayTeamName: string;
}

export function LineupPitch({ homeLineup, awayLineup, homeTeamName, awayTeamName }: LineupPitchProps) {
  if (!homeLineup && !awayLineup) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Đội hình ra sân</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            Chưa có thông tin đội hình
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Đội hình dự kiến / Chính thức</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Home Team */}
          <div>
            <h3 className="font-bold text-lg mb-2 text-primary">{homeTeamName} {homeLineup?.formation && `(${homeLineup.formation})`}</h3>
            {homeLineup?.coach && <p className="text-sm text-muted-foreground mb-4">HLV: {homeLineup.coach}</p>}
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-sm border-b pb-1 mb-2">Đội hình chính</h4>
                <ul className="space-y-1">
                  {homeLineup?.startingXI?.map((player, idx) => (
                    <li key={idx} className="flex items-center text-sm">
                      <span className="w-6 text-muted-foreground font-mono">{player.number || '-'}</span>
                      <span className="font-medium flex-1">{player.name}</span>
                      <span className="text-muted-foreground text-xs">{player.position}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              {homeLineup?.substitutes && homeLineup.substitutes.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm border-b pb-1 mb-2">Dự bị</h4>
                  <ul className="space-y-1">
                    {homeLineup.substitutes.map((player, idx) => (
                      <li key={idx} className="flex items-center text-sm">
                        <span className="w-6 text-muted-foreground font-mono">{player.number || '-'}</span>
                        <span className="text-muted-foreground flex-1">{player.name}</span>
                        <span className="text-muted-foreground text-xs">{player.position}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Away Team */}
          <div>
            <h3 className="font-bold text-lg mb-2 text-primary">{awayTeamName} {awayLineup?.formation && `(${awayLineup.formation})`}</h3>
            {awayLineup?.coach && <p className="text-sm text-muted-foreground mb-4">HLV: {awayLineup.coach}</p>}
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-sm border-b pb-1 mb-2">Đội hình chính</h4>
                <ul className="space-y-1">
                  {awayLineup?.startingXI?.map((player, idx) => (
                    <li key={idx} className="flex items-center text-sm">
                      <span className="w-6 text-muted-foreground font-mono">{player.number || '-'}</span>
                      <span className="font-medium flex-1">{player.name}</span>
                      <span className="text-muted-foreground text-xs">{player.position}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              {awayLineup?.substitutes && awayLineup.substitutes.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm border-b pb-1 mb-2">Dự bị</h4>
                  <ul className="space-y-1">
                    {awayLineup.substitutes.map((player, idx) => (
                      <li key={idx} className="flex items-center text-sm">
                        <span className="w-6 text-muted-foreground font-mono">{player.number || '-'}</span>
                        <span className="text-muted-foreground flex-1">{player.name}</span>
                        <span className="text-muted-foreground text-xs">{player.position}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
