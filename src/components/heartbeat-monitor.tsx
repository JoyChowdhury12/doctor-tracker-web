'use client';

import { Heart } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/** One heartbeat (P wave, QRS spike, T wave) every 400 units. */
function ecgPath(beats: number) {
  const base = 90;
  let d = `M0 ${base}`;
  for (let i = 0; i < beats; i++) {
    const x = i * 400;
    d += ` H${x + 120}`;
    d += ` C${x + 130} ${base} ${x + 135} ${base - 12} ${x + 145} ${base - 12} C${x + 155} ${base - 12} ${x + 160} ${base} ${x + 170} ${base}`;
    d += ` H${x + 190} L${x + 198} ${base + 12} L${x + 212} ${base - 70} L${x + 226} ${base + 28} L${x + 236} ${base}`;
    d += ` H${x + 262} C${x + 276} ${base} ${x + 284} ${base - 20} ${x + 300} ${base - 20} C${x + 316} ${base - 20} ${x + 324} ${base} ${x + 338} ${base}`;
  }
  return d + ` H${beats * 400}`;
}

const TRACE = ecgPath(3);
const RESTING = 72;
const MAX = 110;

/**
 * A live-looking monitor: the trace sweeps continuously, and it responds to
 * the person signing in. Every keystroke anywhere on the page makes the line
 * flare and nudges the heart rate up; at rest it settles back to 72 bpm.
 */
export function HeartbeatMonitor({ className }: { className?: string }) {
  const [bpm, setBpm] = useState(RESTING);
  const [flare, setFlare] = useState(false);
  const flareTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onInput = () => {
      setBpm((b) => Math.min(MAX, b + 4));
      setFlare(true);
      clearTimeout(flareTimer.current);
      flareTimer.current = setTimeout(() => setFlare(false), 220);
    };
    document.addEventListener('input', onInput);
    // Settle back towards resting rate when the user stops typing
    const decay = setInterval(() => setBpm((b) => (b > RESTING ? Math.max(RESTING, b - 2) : b)), 500);
    return () => {
      document.removeEventListener('input', onInput);
      clearInterval(decay);
      clearTimeout(flareTimer.current);
    };
  }, []);

  return (
    <div className={cn('relative', className)}>
      <div className="mb-3 flex items-center gap-2 text-sm text-white/70" aria-hidden>
        <Heart
          className="animate-heart size-4 fill-[#8ff0cf] text-[#8ff0cf] drop-shadow-[0_0_6px_rgb(143_240_207/0.8)]"
          style={{ animationDuration: `${(60 / bpm).toFixed(2)}s` }}
        />
        <span className="font-semibold text-white tabular-nums">{bpm}</span>
        <span>bpm</span>
      </div>
      <svg viewBox="0 0 1200 140" preserveAspectRatio="none" className="h-28 w-full overflow-visible" aria-hidden>
        <path d={TRACE} fill="none" stroke="#7fd4b9" strokeOpacity="0.16" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <path
          d={TRACE}
          fill="none"
          stroke="#8ff0cf"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          vectorEffect="non-scaling-stroke"
          className="monitor-sweep transition-[stroke-width,filter] duration-200"
          style={{
            strokeWidth: flare ? 3.5 : 2.5,
            filter: flare ? 'drop-shadow(0 0 10px rgb(143 240 207 / 1))' : 'drop-shadow(0 0 6px rgb(127 212 185 / 0.8))',
          }}
        />
      </svg>
    </div>
  );
}
