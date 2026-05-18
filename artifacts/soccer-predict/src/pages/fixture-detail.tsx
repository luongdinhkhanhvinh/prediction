import React from 'react';
import { useRoute } from 'wouter';
import { cn } from '@/lib/utils';
import { MainLayout } from '@/components/layout/MainLayout';
import { useGetFixtureDetail, useGetFixturePrediction, getGetFixtureDetailQueryKey, getGetFixturePredictionQueryKey } from '@workspace/api-client-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TeamLogo } from '@/components/TeamLogo';
import { WinProbabilityBar } from '@/components/WinProbabilityBar';
import { FormBadge } from '@/components/FormBadge';
import { LineupPitch } from '@/components/LineupPitch';
import { Activity, Target, TrendingUp, ShieldAlert, BarChart2, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FixtureDetail() {
  const [, params] = useRoute('/fixture/:id');
  const id = params?.id || '';

  const { data: detail, isLoading: isLoadingDetail } = useGetFixtureDetail(id, {
    query: {
      enabled: !!id,
      queryKey: getGetFixtureDetailQueryKey(id)
    }
  });

  const { data: prediction, isLoading: isLoadingPrediction } = useGetFixturePrediction(id, {
    query: {
      enabled: !!id,
      queryKey: getGetFixturePredictionQueryKey(id)
    }
  });

  const isLoading = isLoadingDetail || isLoadingPrediction;

  if (isLoading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <Skeleton className="h-48 w-full rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-64 rounded-xl col-span-2" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!detail || !prediction) {
    return (
      <MainLayout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">Không tìm thấy thông tin trận đấu</h2>
        </div>
      </MainLayout>
    );
  }

  const { fixture, homeTeamStats, awayTeamStats, headToHead } = detail;

  const getConfidenceColor = (confidence: string) => {
    switch (confidence.toLowerCase()) {
      case 'high': return 'bg-green-500 hover:bg-green-600';
      case 'medium': return 'bg-yellow-500 hover:bg-yellow-600 text-black';
      case 'low': return 'bg-red-500 hover:bg-red-600';
      default: return 'bg-primary hover:bg-primary/90';
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        
        {/* Match Header Hero */}
        <Card className="overflow-hidden border-none shadow-md bg-gradient-to-br from-sidebar to-sidebar-accent text-sidebar-foreground">
          <CardContent className="p-6 sm:p-10">
            <div className="text-center mb-6">
              <Badge variant="outline" className="bg-white/10 text-white border-white/20 mb-2">
                {fixture.leagueName}
              </Badge>
              <div className="text-sm font-medium text-white/70">
                {fixture.matchDate} • {fixture.matchTime}
                {fixture.venue && ` • ${fixture.venue}`}
              </div>
            </div>
            
            <div className="flex items-center justify-between sm:justify-center sm:gap-16">
              {/* Home */}
              <div className="flex flex-col items-center gap-3 w-1/3 sm:w-auto">
                <TeamLogo src={fixture.homeTeam.logo} name={fixture.homeTeam.name} size="xl" className="bg-white p-2 rounded-full shadow-lg" />
                <h2 className="text-lg sm:text-2xl font-bold text-center">{fixture.homeTeam.name}</h2>
                <div className="text-xs sm:text-sm font-medium text-white/80">Hạng {fixture.homeTeam.rank || '-'}</div>
              </div>
              
              {/* Center */}
              <div className="flex flex-col items-center gap-2">
                <div className="text-3xl sm:text-5xl font-black italic text-white/90">VS</div>
                <Badge className={getConfidenceColor(prediction.confidence)}>
                  Tin cậy: {prediction.confidence === 'High' ? 'Cao' : prediction.confidence === 'Medium' ? 'TB' : 'Thấp'}
                </Badge>
              </div>
              
              {/* Away */}
              <div className="flex flex-col items-center gap-3 w-1/3 sm:w-auto">
                <TeamLogo src={fixture.awayTeam.logo} name={fixture.awayTeam.name} size="xl" className="bg-white p-2 rounded-full shadow-lg" />
                <h2 className="text-lg sm:text-2xl font-bold text-center">{fixture.awayTeam.name}</h2>
                <div className="text-xs sm:text-sm font-medium text-white/80">Hạng {fixture.awayTeam.rank || '-'}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prediction Main Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="lg:col-span-2 space-y-6">
            {/* Win Probabilities */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Dự đoán tỷ lệ thắng
                </CardTitle>
              </CardHeader>
              <CardContent>
                <WinProbabilityBar 
                  homePct={prediction.homeWinPct} 
                  drawPct={prediction.drawPct} 
                  awayPct={prediction.awayWinPct} 
                  showLabels 
                  className="mb-6 h-4"
                />
                
                <div className="bg-muted/50 p-4 rounded-lg border border-border">
                  <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-1">Dự đoán tốt nhất</h4>
                      <p className="text-xl font-bold text-primary">{prediction.recommendedBet}</p>
                    </div>
                    <div className="flex gap-4">
                      <div className="text-center bg-background px-4 py-2 rounded-md shadow-sm border border-border">
                        <div className="text-xs text-muted-foreground mb-1">BTTS</div>
                        <div className="font-bold">{prediction.bothTeamsScore}%</div>
                      </div>
                      <div className="text-center bg-background px-4 py-2 rounded-md shadow-sm border border-border">
                        <div className="text-xs text-muted-foreground mb-1">Tài 2.5</div>
                        <div className="font-bold">{prediction.over25Goals}%</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 text-sm text-muted-foreground border-l-4 border-primary pl-4 py-2 bg-primary/5 italic">
                  {prediction.analysis}
                </div>
              </CardContent>
            </Card>

            {/* Key Factors */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  Yếu tố quyết định
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {prediction.keyFactors.map((factor, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-center gap-4 p-3 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors"
                    >
                      <div className={cn(
                        "w-2 h-10 rounded-full",
                        factor.impact === 'positive' ? "bg-green-500" : factor.impact === 'negative' ? "bg-red-500" : "bg-slate-400"
                      )} />
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{factor.label}</p>
                        <p className="text-muted-foreground text-xs">{factor.value}</p>
                      </div>
                      {factor.favoredTeam && (
                        <Badge variant="outline" className="bg-background">
                          Ưu thế: {factor.favoredTeam === 'home' ? fixture.homeTeam.name : fixture.awayTeam.name}
                        </Badge>
                      )}
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Lineups */}
            <LineupPitch 
              homeLineup={detail.homeLineup} 
              awayLineup={detail.awayLineup} 
              homeTeamName={fixture.homeTeam.name}
              awayTeamName={fixture.awayTeam.name}
            />
          </div>

          <div className="space-y-6">
            {/* Expected Goals */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Bàn thắng kỳ vọng (xG)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between px-2 mb-2">
                  <span className="font-bold text-primary">{prediction.expectedGoals?.home?.toFixed(2) || '-'}</span>
                  <span className="text-muted-foreground text-sm font-medium">xG</span>
                  <span className="font-bold text-green-600">{prediction.expectedGoals?.away?.toFixed(2) || '-'}</span>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
                  <div 
                    className="bg-primary" 
                    style={{ width: `${(prediction.expectedGoals?.home || 1) / ((prediction.expectedGoals?.home || 1) + (prediction.expectedGoals?.away || 1)) * 100}%` }} 
                  />
                  <div 
                    className="bg-green-500" 
                    style={{ width: `${(prediction.expectedGoals?.away || 1) / ((prediction.expectedGoals?.home || 1) + (prediction.expectedGoals?.away || 1)) * 100}%` }} 
                  />
                </div>
              </CardContent>
            </Card>

            {/* Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Activity className="w-5 h-5" />
                  Phong độ (5 trận gần nhất)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-sm">{fixture.homeTeam.name}</span>
                  </div>
                  <div className="flex gap-2">
                    {homeTeamStats.form.split('').map((char, i) => (
                      <FormBadge key={i} result={char} />
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-sm">{fixture.awayTeam.name}</span>
                  </div>
                  <div className="flex gap-2">
                    {awayTeamStats.form.split('').map((char, i) => (
                      <FormBadge key={i} result={char} />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* H2H */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Thành tích đối đầu</CardTitle>
                <CardDescription>
                  {headToHead.totalMatches} trận: {fixture.homeTeam.name} thắng {headToHead.homeWins} - {headToHead.draws} Hòa - {fixture.awayTeam.name} thắng {headToHead.awayWins}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {headToHead.recentMatches.slice(0, 5).map((match, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm py-2 border-b last:border-0 border-border">
                      <div className="text-muted-foreground w-12">{new Date(match.date).getFullYear()}</div>
                      <div className="flex-1 flex items-center justify-end gap-2 text-right">
                        <span className={match.homeScore > match.awayScore ? "font-bold" : ""}>{match.homeTeam}</span>
                      </div>
                      <div className="px-3 py-1 bg-muted rounded font-bold mx-2 shrink-0">
                        {match.homeScore} - {match.awayScore}
                      </div>
                      <div className="flex-1 flex items-center gap-2">
                        <span className={match.awayScore > match.homeScore ? "font-bold" : ""}>{match.awayTeam}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
