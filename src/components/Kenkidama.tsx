import { useMemo } from 'react';

interface KenkidamaProps {
  /** 達成率 0〜1（1を超えると最大サイズ+祝福モード） */
  progress: number;
  /** 表示用の達成率% */
  percent: number;
}

interface Particle {
  angle: number;
  distance: number;
  size: number;
  dur: number;
  delay: number;
}

export default function Kenkidama({ progress, percent }: KenkidamaProps) {
  const ratio = Math.min(1, Math.max(0, progress));
  const achieved = progress >= 1;
  const size = 130 + ratio * 150; // 130px → 280px
  const glow = 30 + ratio * 90;
  const particleCount = Math.floor(4 + ratio * 20);

  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: particleCount }, (_, i) => ({
        angle: (i / particleCount) * 360 + Math.random() * 24,
        distance: 30 + Math.random() * 70,
        size: 2 + Math.random() * 3,
        dur: 1.6 + Math.random() * 2.2,
        delay: Math.random() * 3,
      })),
    [particleCount],
  );

  const core = achieved
    ? 'radial-gradient(circle at 35% 32%, #fffef0 0%, #ffe98a 22%, #ffc44d 48%, #ff9d2e 72%, #b35b00 100%)'
    : 'radial-gradient(circle at 35% 32%, #ffffff 0%, #c8fff4 20%, #6fe8ff 45%, #2bb3e6 70%, #0b5c8f 100%)';

  return (
    <div className="relative flex items-center justify-center" style={{ width: 340, height: 340 }}>
      {/* 外側のオーラ */}
      <div
        className="pointer-events-none absolute rounded-full transition-all duration-700"
        style={{
          width: size + 80,
          height: size + 80,
          background: achieved
            ? 'radial-gradient(circle, rgba(255,190,80,0.22) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(90,220,255,0.18) 0%, transparent 70%)',
        }}
      />

      {/* 粒子（パーティクル） */}
      {particles.map((p, i) => (
        <div
          key={`${particleCount}-${i}`}
          className="particle pointer-events-none absolute left-1/2 top-1/2 rounded-full"
          style={
            {
              width: p.size,
              height: p.size,
              background: achieved ? '#ffe08a' : '#aef4ff',
              boxShadow: `0 0 ${p.size * 3}px ${achieved ? '#ffc44d' : '#6fe8ff'}`,
              '--angle': `${p.angle}deg`,
              '--r': `${size / 2}px`,
              '--dist': `${p.distance}px`,
              animationDuration: `${p.dur / (0.6 + ratio)}s`,
              animationDelay: `${p.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* 健気玉本体 */}
      <div
        className="orb relative flex items-center justify-center rounded-full transition-all duration-700"
        style={{
          width: size,
          height: size,
          background: core,
          boxShadow: `0 0 ${glow}px ${achieved ? 'rgba(255,180,60,0.75)' : 'rgba(90,220,255,0.65)'}, 0 0 ${glow * 2.2}px ${achieved ? 'rgba(255,160,40,0.4)' : 'rgba(60,180,255,0.35)'}, inset 0 0 ${size * 0.25}px rgba(255,255,255,0.55)`,
        }}
      >
        {/* 回転する光の渦 */}
        <div className="swirl absolute inset-0 overflow-hidden rounded-full opacity-60">
          <div
            className="absolute inset-[-50%] animate-spin"
            style={{
              background: `conic-gradient(from 0deg, transparent 0%, ${
                achieved ? 'rgba(255,255,220,0.5)' : 'rgba(200,250,255,0.5)'
              } 12%, transparent 30%, transparent 55%, ${
                achieved ? 'rgba(255,240,180,0.4)' : 'rgba(150,230,255,0.4)'
              } 70%, transparent 90%)`,
              animationDuration: `${8 - ratio * 5.5}s`,
            }}
          />
        </div>

        {/* 達成率 */}
        <div className="relative z-10 flex flex-col items-center">
          <span
            className="font-bold tabular-nums leading-none text-slate-900/90 transition-all duration-700"
            style={{ fontSize: 28 + ratio * 22 }}
          >
            {percent}
            <span className="text-base font-semibold">%</span>
          </span>
          {achieved && (
            <span className="mt-1 text-[10px] font-semibold tracking-widest text-amber-900/80">
              FULL CHARGE
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
