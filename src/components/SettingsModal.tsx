import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  activityLabels,
  calcGoalSteps,
  type ActivityLevel,
  type BodyProfile,
} from '@/lib/goal';

interface SettingsModalProps {
  open: boolean;
  profile: BodyProfile;
  onSave: (profile: BodyProfile) => void;
  onClose: () => void;
}

const levels: ActivityLevel[] = ['low', 'normal', 'high'];

export default function SettingsModal({ open, profile, onSave, onClose }: SettingsModalProps) {
  const [draft, setDraft] = useState<BodyProfile>(profile);

  useEffect(() => {
    if (open) setDraft(profile);
  }, [open, profile]);

  if (!open) return null;

  const goal = calcGoalSteps(draft);

  const num = (v: string, min: number, max: number, fallback: number) => {
    const n = Number(v);
    if (Number.isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="modal-backdrop absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="modal-panel relative m-0 w-full max-w-md rounded-t-3xl border border-white/10 bg-[#0d1424]/95 p-6 pb-8 shadow-2xl sm:m-4 sm:rounded-3xl sm:pb-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">身体情報の設定</h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="閉じる"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">年齢</span>
            <div className="flex items-center rounded-xl border border-white/10 bg-white/5 px-4">
              <input
                type="number"
                inputMode="numeric"
                min={5}
                max={100}
                value={draft.age}
                onChange={(e) =>
                  setDraft({ ...draft, age: num(e.target.value, 5, 100, draft.age) })
                }
                className="w-full bg-transparent py-3 text-lg font-semibold text-white outline-none"
              />
              <span className="text-sm text-slate-400">歳</span>
            </div>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">身長</span>
              <div className="flex items-center rounded-xl border border-white/10 bg-white/5 px-4">
                <input
                  type="number"
                  inputMode="numeric"
                  min={80}
                  max={230}
                  value={draft.heightCm}
                  onChange={(e) =>
                    setDraft({ ...draft, heightCm: num(e.target.value, 80, 230, draft.heightCm) })
                  }
                  className="w-full bg-transparent py-3 text-lg font-semibold text-white outline-none"
                />
                <span className="text-sm text-slate-400">cm</span>
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">体重</span>
              <div className="flex items-center rounded-xl border border-white/10 bg-white/5 px-4">
                <input
                  type="number"
                  inputMode="numeric"
                  min={20}
                  max={200}
                  value={draft.weightKg}
                  onChange={(e) =>
                    setDraft({ ...draft, weightKg: num(e.target.value, 20, 200, draft.weightKg) })
                  }
                  className="w-full bg-transparent py-3 text-lg font-semibold text-white outline-none"
                />
                <span className="text-sm text-slate-400">kg</span>
              </div>
            </label>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-400">運動レベル</span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-white/5 p-1.5">
              {levels.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setDraft({ ...draft, activityLevel: lv })}
                  className={`rounded-lg px-2 py-2.5 text-xs font-semibold transition-all duration-200 ${
                    draft.activityLevel === lv
                      ? 'bg-cyan-400/90 text-slate-900 shadow-lg shadow-cyan-500/30'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {activityLabels[lv]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4 text-center">
          <p className="text-xs text-slate-400">このあなたの目標歩数</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-cyan-300">
            {goal.toLocaleString('ja-JP')}
            <span className="ml-1 text-sm font-medium text-slate-400">歩 / 日</span>
          </p>
        </div>

        <button
          onClick={() => onSave(draft)}
          className="mt-5 w-full rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 py-3.5 text-base font-bold text-slate-900 shadow-lg shadow-cyan-500/30 transition active:scale-[0.98]"
        >
          保存する
        </button>
      </div>
    </div>
  );
}
