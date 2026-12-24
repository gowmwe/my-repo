import { useCallback, useEffect, useState } from 'react';
import { Settings, RefreshCw, Footprints } from 'lucide-react';
import Kenkidama from '@/components/Kenkidama';
import Stars from '@/components/Stars';
import SettingsModal from '@/components/SettingsModal';
import { supabase } from '@/lib/supabase';
import { calcGoalSteps, defaultProfile, type BodyProfile } from '@/lib/goal';

interface AppState {
  steps: number;
  profile: BodyProfile;
}

export default function App() {
  const [steps, setSteps] = useState(0);
  const [profile, setProfile] = useState<BodyProfile>(defaultProfile);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from('app_state').select('*').eq('id', 1).maybeSingle();
      if (error) {
        console.error(error);
      } else if (data) {
        setSteps(data.steps);
        setProfile({
          age: data.age,
          heightCm: data.height_cm,
          weightKg: data.weight_kg,
          activityLevel: data.activity_level as BodyProfile['activityLevel'],
        });
      }
      setLoaded(true);
    })();
  }, []);

  const persist = useCallback((steps: number, profile: BodyProfile) => {
    (async () => {
      const { error } = await supabase
        .from('app_state')
        .update({
          steps,
          age: profile.age,
          height_cm: profile.heightCm,
          weight_kg: profile.weightKg,
          activity_level: profile.activityLevel,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 1);
      if (error) console.error(error);
    })();
  }, []);

  const updateSteps = useCallback(
    (fn: (prev: number) => number) => {
      setSteps((prev) => {
        const next = Math.max(0, fn(prev));
        persist(next, profile);
        return next;
      });
    },
    [persist, profile],
  );

  const goal = calcGoalSteps(profile);
  const progress = goal > 0 ? steps / goal : 0;
  const percent = Math.min(100, Math.round(progress * 100));

  const saveProfile = (p: BodyProfile) => {
    setProfile(p);
    persist(steps, p);
    setSettingsOpen(false);
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#050a14] font-sans text-white">
      <Stars />

      {/* ヘッダー */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-5">
        <div className="flex items-center gap-2">
          <Footprints size={18} className="text-cyan-300" />
          <h1 className="text-sm font-bold tracking-widest text-slate-200">健気玉</h1>
        </div>
        <button
          onClick={() => setSettingsOpen(true)}
          className="rounded-full border border-white/10 bg-white/5 p-2.5 text-slate-300 backdrop-blur transition hover:bg-white/10 hover:text-white active:scale-95"
          aria-label="身体情報を設定"
        >
          <Settings size={18} />
        </button>
      </header>

      {/* 中央：健気玉 */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6">
        <Kenkidama progress={progress} percent={percent} />
      </main>

      {/* 数字表示 */}
      <section className="relative z-10 px-6 pb-2 text-center">
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-5xl font-extrabold tabular-nums tracking-tight text-white">
            {steps.toLocaleString('ja-JP')}
          </span>
          <span className="text-lg font-medium text-slate-400">歩</span>
        </div>
        <p className="mt-1 text-sm font-medium tabular-nums text-slate-400">
          目標 {goal.toLocaleString('ja-JP')} 歩
        </p>
        <div className="mx-auto mt-4 h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              progress >= 1
                ? 'bg-gradient-to-r from-amber-300 to-orange-400'
                : 'bg-gradient-to-r from-cyan-300 to-sky-400'
            }`}
            style={{ width: `${Math.min(100, progress * 100)}%` }}
          />
        </div>
      </section>

      {/* テスト用コントロール */}
      <footer className="relative z-10 px-5 pb-6 pt-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-slate-500">
              テスト用
            </span>
            <button
              onClick={() => updateSteps(() => 0)}
              className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <RefreshCw size={12} />
              リセット
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              onClick={() => updateSteps((s) => s + 500)}
              className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 py-3 text-sm font-bold text-cyan-300 transition hover:bg-cyan-400/20 active:scale-[0.97]"
            >
              +500歩
            </button>
            <button
              onClick={() => updateSteps((s) => s + 1000)}
              className="rounded-xl border border-sky-400/30 bg-sky-400/10 py-3 text-sm font-bold text-sky-300 transition hover:bg-sky-400/20 active:scale-[0.97]"
            >
              +1,000歩
            </button>
          </div>

          <input
            type="range"
            min={0}
            max={goal}
            step={100}
            value={Math.min(steps, goal)}
            onChange={(e) => updateSteps(() => Number(e.target.value))}
            className="kenkidama-range mt-4 w-full"
            aria-label="歩数を調整"
          />
          <p className="mt-1 text-center text-[10px] text-slate-500">
            スライダーで歩数を直接調整できます
          </p>
        </div>
      </footer>

      <SettingsModal
        open={settingsOpen}
        profile={profile}
        onSave={saveProfile}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
