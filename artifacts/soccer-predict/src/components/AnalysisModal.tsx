import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { TeamLogo } from './TeamLogo';
import { CheckCircle2 } from 'lucide-react';

interface AnalysisStep {
  pct: number;
  label: string;
}

const STEPS: AnalysisStep[] = [
  { pct: 10, label: 'Khởi động hệ thống phân tích...' },
  { pct: 25, label: 'Phân tích phong độ trong 5 trận gần đây' },
  { pct: 42, label: 'Kiểm tra lịch sử đối đầu (H2H)' },
  { pct: 58, label: 'Đánh giá đội hình & sơ đồ ra sân' },
  { pct: 73, label: 'Tính toán tỷ lệ cược thực tế' },
  { pct: 87, label: 'Phân tích xếp hạng & hiệu suất đội' },
  { pct: 100, label: 'Hoàn tất! Đang tải kết quả...' },
];

const RADIUS = 72;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface AnalysisModalProps {
  open: boolean;
  onClose: () => void;
  fixtureId: string;
  homeTeam: { name: string; logo: string | null | undefined };
  awayTeam: { name: string; logo: string | null | undefined };
  leagueName: string;
}

export function AnalysisModal({ open, onClose, fixtureId, homeTeam, awayTeam, leagueName }: AnalysisModalProps) {
  const [, setLocation] = useLocation();
  const [progress, setProgress] = useState(0);
  const [visibleSteps, setVisibleSteps] = useState<AnalysisStep[]>([]);
  const [done, setDone] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  const DURATION = 3200; // ms total

  useEffect(() => {
    if (!open) {
      setProgress(0);
      setVisibleSteps([]);
      setDone(false);
      startRef.current = null;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    // Easing: starts fast, slows in middle, accelerates again at end
    const ease = (t: number) => {
      // slow in the 40-70% zone to feel like "thinking"
      if (t < 0.35) return t * 1.2;
      if (t < 0.75) return 0.42 + (t - 0.35) * 0.7;
      return 0.70 + (t - 0.75) * 1.2;
    };

    const animate = (timestamp: number) => {
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const raw = Math.min(elapsed / DURATION, 1);
      const eased = Math.min(ease(raw), 1);
      const pct = Math.round(eased * 100);

      setProgress(pct);
      setVisibleSteps(STEPS.filter((s) => s.pct <= pct));

      if (raw < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setDone(true);
        setTimeout(() => {
          onClose();
          setLocation(`/fixture/${fixtureId}`);
        }, 500);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [open]);

  const strokeDash = CIRCUMFERENCE - (progress / 100) * CIRCUMFERENCE;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v && !done) onClose(); }}>
      <DialogContent
        className="max-w-sm w-full p-0 overflow-hidden border-0 bg-transparent shadow-none"
        style={{ background: 'transparent' }}
      >
        <div className="relative rounded-2xl overflow-hidden bg-[hsl(var(--card))] border border-border shadow-2xl">
          {/* Dark header strip */}
          <div className="bg-sidebar px-6 pt-6 pb-5 text-center">
            <p className="text-xs uppercase tracking-widest text-sidebar-foreground/50 font-semibold mb-4">
              {leagueName}
            </p>
            <div className="flex items-center justify-center gap-4">
              <div className="flex flex-col items-center gap-1.5">
                <TeamLogo src={homeTeam.logo} name={homeTeam.name} size="lg" />
                <span className="text-sidebar-foreground text-sm font-semibold max-w-[90px] text-center leading-tight line-clamp-2">
                  {homeTeam.name}
                </span>
              </div>
              <span className="text-sidebar-foreground/40 font-bold text-lg">VS</span>
              <div className="flex flex-col items-center gap-1.5">
                <TeamLogo src={awayTeam.logo} name={awayTeam.name} size="lg" />
                <span className="text-sidebar-foreground text-sm font-semibold max-w-[90px] text-center leading-tight line-clamp-2">
                  {awayTeam.name}
                </span>
              </div>
            </div>
          </div>

          {/* Progress ring */}
          <div className="px-6 py-6 flex flex-col items-center gap-5">
            <div className="relative flex items-center justify-center">
              <svg width={168} height={168} className="-rotate-90">
                {/* Track */}
                <circle
                  cx={84}
                  cy={84}
                  r={RADIUS}
                  fill="none"
                  stroke="hsl(var(--muted))"
                  strokeWidth={10}
                />
                {/* Progress */}
                <motion.circle
                  cx={84}
                  cy={84}
                  r={RADIUS}
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={strokeDash}
                  style={{ transition: 'stroke-dashoffset 0.12s linear' }}
                />
              </svg>
              {/* Center text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
                <AnimatePresence mode="wait">
                  {done ? (
                    <motion.div
                      key="done"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex flex-col items-center gap-1"
                    >
                      <CheckCircle2 className="w-8 h-8 text-green-500" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="pct"
                      className="flex flex-col items-center"
                    >
                      <span className="text-3xl font-bold tabular-nums text-foreground">{progress}%</span>
                      <span className="text-[10px] text-muted-foreground font-medium tracking-wide">ĐANG PHÂN TÍCH</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Steps feed */}
            <div className="w-full space-y-1.5 min-h-[120px]">
              <AnimatePresence initial={false}>
                {visibleSteps.map((step, i) => {
                  const isLatest = i === visibleSteps.length - 1;
                  return (
                    <motion.div
                      key={step.pct}
                      initial={{ opacity: 0, x: -12, height: 0 }}
                      animate={{ opacity: 1, x: 0, height: 'auto' }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                      className="flex items-center gap-2.5 overflow-hidden"
                    >
                      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${isLatest ? 'bg-primary animate-pulse' : 'bg-green-500'}`} />
                      <span
                        className={`text-xs font-medium leading-snug transition-colors ${
                          isLatest ? 'text-primary' : 'text-muted-foreground'
                        }`}
                      >
                        <span className="text-muted-foreground/60 font-mono mr-1">{step.pct}%</span>
                        {step.label}
                      </span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
