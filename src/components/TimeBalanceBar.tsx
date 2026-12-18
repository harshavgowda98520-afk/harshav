import React, { useEffect, useState } from 'react';
import { Briefcase, Heart, Pause, Play, Plus, RotateCcw, CheckCircle2 } from 'lucide-react';
import { ActiveTimerState, BalanceSettings, TaskCategory } from '../types';
import { formatDuration } from '../store';

interface TimeBalanceBarProps {
  settings: BalanceSettings;
  workMinutesToday: number;
  familyMinutesToday: number;
  timer: ActiveTimerState;
  onQuickLog: (category: TaskCategory, minutes: number, label: string) => void;
  onTimerChange: (next: ActiveTimerState) => void;
  onCommitTimer: (category: TaskCategory, minutes: number, label: string) => void;
}

function formatClock(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const TimeBalanceBar: React.FC<TimeBalanceBarProps> = ({
  settings,
  workMinutesToday,
  familyMinutesToday,
  timer,
  onQuickLog,
  onTimerChange,
  onCommitTimer,
}) => {
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    if (!timer.running) return;
    const interval = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [timer.running]);

  const elapsedSeconds =
    timer.accumulatedSeconds +
    (timer.running && timer.startedAtMs ? Math.max(0, Math.floor((nowMs - timer.startedAtMs) / 1000)) : 0);

  const totalMinutes = workMinutesToday + familyMinutesToday;
  const workShare = totalMinutes > 0 ? Math.round((workMinutesToday / totalMinutes) * 100) : 50;
  const familyShare = totalMinutes > 0 ? 100 - workShare : 50;

  const workGoalPct = Math.min(100, Math.round((workMinutesToday / Math.max(30, settings.dailyWorkGoalMinutes)) * 100));
  const familyGoalPct = Math.min(
    100,
    Math.round((familyMinutesToday / Math.max(30, settings.dailyFamilyGoalMinutes)) * 100)
  );

  const radiusClass =
    settings.cardRadius === 'sharp'
      ? 'rounded-lg'
      : settings.cardRadius === 'soft'
      ? 'rounded-2xl'
      : 'rounded-xl';

  const startOrSwitchTimer = (cat: TaskCategory) => {
    if (timer.running && timer.category === cat) {
      // Pause
      const added = timer.startedAtMs ? Math.floor((Date.now() - timer.startedAtMs) / 1000) : 0;
      onTimerChange({
        ...timer,
        running: false,
        startedAtMs: null,
        accumulatedSeconds: timer.accumulatedSeconds + added,
      });
      return;
    }

    // Start or switch category cleanly
    onTimerChange({
      running: true,
      category: cat,
      label: cat === 'work' ? `${settings.workLabel} focus session` : `${settings.familyLabel} quality time`,
      startedAtMs: Date.now(),
      accumulatedSeconds: timer.category === cat ? timer.accumulatedSeconds : 0,
    });
  };

  const handleSaveTimer = () => {
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    onCommitTimer(
      timer.category,
      mins,
      timer.label || (timer.category === 'work' ? `${settings.workLabel} session` : `${settings.familyLabel} time`)
    );
    onTimerChange({
      ...timer,
      running: false,
      startedAtMs: null,
      accumulatedSeconds: 0,
    });
  };

  const handleResetTimer = () => {
    onTimerChange({
      ...timer,
      running: false,
      startedAtMs: null,
      accumulatedSeconds: 0,
    });
  };

  return (
    <section
      className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {settings.showBalanceBar && (
          <div className={settings.showQuickTimer ? 'lg:col-span-7' : 'lg:col-span-12'}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {settings.userName}&apos;s Daily Time Split
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Give focused hours to {settings.workLabel.toLowerCase()} and protected time to{' '}
                  {settings.familyLabel.toLowerCase()}.
                </p>
              </div>
              <div className="font-mono-num text-xs font-medium text-slate-600 dark:text-slate-300">
                {workShare}% {settings.workLabel} / {familyShare}% {settings.familyLabel}
              </div>
            </div>

            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                style={{ width: `${workShare}%`, backgroundColor: settings.workAccent }}
                className="h-full transition-all duration-300"
                title={`${settings.workLabel}: ${formatDuration(workMinutesToday)}`}
              />
              <div
                style={{ width: `${familyShare}%`, backgroundColor: settings.familyAccent }}
                className="h-full transition-all duration-300"
                title={`${settings.familyLabel}: ${formatDuration(familyMinutesToday)}`}
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <Briefcase className="h-3.5 w-3.5" style={{ color: settings.workAccent }} />
                    <span>{settings.workLabel} logged</span>
                  </div>
                  <div className="mt-1 font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
                    {formatDuration(workMinutesToday)}{' '}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      / {formatDuration(settings.dailyWorkGoalMinutes)} ({workGoalPct}%)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onQuickLog('work', 30, `Quick ${settings.workLabel.toLowerCase()} block`)}
                    className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium tabular-nums text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-3 w-3" />
                    30m
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickLog('work', 60, `Deep ${settings.workLabel.toLowerCase()} hour`)}
                    className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium tabular-nums text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-3 w-3" />
                    1h
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <Heart className="h-3.5 w-3.5" style={{ color: settings.familyAccent }} />
                    <span>{settings.familyLabel} logged</span>
                  </div>
                  <div className="mt-1 font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
                    {formatDuration(familyMinutesToday)}{' '}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      / {formatDuration(settings.dailyFamilyGoalMinutes)} ({familyGoalPct}%)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onQuickLog('family', 30, `Dedicated ${settings.familyLabel.toLowerCase()} time`)}
                    className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium tabular-nums text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-3 w-3" />
                    30m
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickLog('family', 60, `Quality ${settings.familyLabel.toLowerCase()} hour`)}
                    className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium tabular-nums text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-3 w-3" />
                    1h
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {settings.showQuickTimer && (
          <div
            className={`${
              settings.showBalanceBar
                ? 'border-t border-slate-200 pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0 dark:border-slate-800'
                : 'lg:col-span-12'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Live Session Timer
                </div>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="font-mono-num text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    {formatClock(elapsedSeconds)}
                  </span>
                  {timer.running && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      Active ({timer.category === 'work' ? settings.workLabel : settings.familyLabel})
                    </span>
                  )}
                </div>
              </div>

              {elapsedSeconds > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSaveTimer}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={handleResetTimer}
                    aria-label="Reset timer"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => startOrSwitchTimer('work')}
                style={{
                  backgroundColor:
                    timer.running && timer.category === 'work' ? undefined : settings.workAccent,
                }}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  timer.running && timer.category === 'work'
                    ? 'border border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                    : 'text-white hover:opacity-90'
                }`}
              >
                {timer.running && timer.category === 'work' ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Pause {settings.workLabel}
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Give {settings.workLabel} Time
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => startOrSwitchTimer('family')}
                style={{
                  backgroundColor:
                    timer.running && timer.category === 'family' ? undefined : settings.familyAccent,
                }}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  timer.running && timer.category === 'family'
                    ? 'border border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                    : 'text-white hover:opacity-90'
                }`}
              >
                {timer.running && timer.category === 'family' ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Pause {settings.familyLabel}
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Give {settings.familyLabel} Time
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
