import React, { useMemo } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { BalanceSettings, TaskItem, TimeLogEntry } from '../types';
import { addDays, formatDuration, getLocalDateStr } from '../store';

interface ReportsViewProps {
  settings: BalanceSettings;
  tasks: TaskItem[];
  timeLogs: TimeLogEntry[];
  onDeleteLog: (id: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  settings,
  tasks,
  timeLogs,
  onDeleteLog,
}) => {
  const today = getLocalDateStr();

  const last7Days = useMemo(() => {
    const days: { date: string; shortLabel: string; workMins: number; familyMins: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dateStr = addDays(today, -i);
      const [y, m, d] = dateStr.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const shortLabel = dt.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });

      const workMins = timeLogs
        .filter((l) => l.date === dateStr && l.category === 'work')
        .reduce((acc, l) => acc + l.minutes, 0);
      const familyMins = timeLogs
        .filter((l) => l.date === dateStr && l.category === 'family')
        .reduce((acc, l) => acc + l.minutes, 0);

      days.push({ date: dateStr, shortLabel, workMins, familyMins });
    }
    return days;
  }, [today, timeLogs]);

  const totalWork7d = last7Days.reduce((a, d) => a + d.workMins, 0);
  const totalFamily7d = last7Days.reduce((a, d) => a + d.familyMins, 0);
  const totalCombined7d = totalWork7d + totalFamily7d;
  const familyPct7d = totalCombined7d > 0 ? Math.round((totalFamily7d / totalCombined7d) * 100) : 0;

  const completedTasks = tasks.filter((t) => t.done).length;
  const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const maxDayMins = Math.max(
    60,
    ...last7Days.map((d) => Math.max(d.workMins, d.familyMins)),
    settings.dailyWorkGoalMinutes
  );

  const exportCsv = () => {
    const header = ['Date', 'Category', 'Minutes', 'Description'];
    const rows = timeLogs
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((l) => [
        l.date,
        l.category === 'work' ? settings.workLabel : settings.familyLabel,
        String(l.minutes),
        `"${(l.label || '').replace(/"/g, '""')}"`,
      ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${settings.userName.toLowerCase()}-work-family-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const radiusClass =
    settings.cardRadius === 'sharp'
      ? 'rounded-lg'
      : settings.cardRadius === 'soft'
      ? 'rounded-2xl'
      : 'rounded-xl';

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article
          className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            7-Day {settings.workLabel} Time
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100">
            {formatDuration(totalWork7d)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Avg {formatDuration(Math.round(totalWork7d / 7))} / day
          </div>
        </article>

        <article
          className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            7-Day {settings.familyLabel} Time
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100">
            {formatDuration(totalFamily7d)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Avg {formatDuration(Math.round(totalFamily7d / 7))} / day
          </div>
        </article>

        <article
          className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {settings.familyLabel} Share
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100">
            {familyPct7d}%
          </div>
          <div className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {familyPct7d >= 25 ? 'Healthy balance' : 'Schedule more family hours'}
          </div>
        </article>

        <article
          className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Task Completion
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100">
            {completionRate}%
          </div>
          <div className="mt-1 font-mono-num text-xs text-slate-500 dark:text-slate-400">
            {completedTasks} of {tasks.length} tasks done
          </div>
        </article>
      </div>

      <section
        className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              7-Day {settings.workLabel} vs {settings.familyLabel} Time Distribution
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Daily logged hours compared across work and family.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: settings.workAccent }} />
              {settings.workLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: settings.familyAccent }} />
              {settings.familyLabel}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-3 pt-2">
          {last7Days.map((day) => {
            const workH = Math.round((day.workMins / maxDayMins) * 140);
            const famH = Math.round((day.familyMins / maxDayMins) * 140);
            return (
              <div key={day.date} className="flex flex-col items-center">
                <div className="flex h-40 w-full items-end justify-center gap-1.5 border-b border-slate-200 pb-2 dark:border-slate-800">
                  <div
                    className="w-4 rounded-t transition-all duration-300 sm:w-5"
                    style={{
                      height: `${Math.max(4, workH)}px`,
                      backgroundColor: settings.workAccent,
                    }}
                    title={`${settings.workLabel}: ${formatDuration(day.workMins)}`}
                  />
                  <div
                    className="w-4 rounded-t transition-all duration-300 sm:w-5"
                    style={{
                      height: `${Math.max(4, famH)}px`,
                      backgroundColor: settings.familyAccent,
                    }}
                    title={`${settings.familyLabel}: ${formatDuration(day.familyMins)}`}
                  />
                </div>
                <div className="mt-2 text-center text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  {day.shortLabel}
                </div>
                <div className="font-mono-num text-[10px] text-slate-400">
                  {formatDuration(day.workMins + day.familyMins)}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section
        className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Time Ledger ({timeLogs.length} entries)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Every recorded work and family time session.
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Download CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Area</th>
                <th className="py-2.5 pr-4">Activity</th>
                <th className="py-2.5 pr-4 text-right">Duration</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {timeLogs
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 pr-4 font-mono-num text-xs text-slate-600 dark:text-slate-300">
                      {entry.date}
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-semibold">
                      <span
                        style={{
                          color: entry.category === 'work' ? settings.workAccent : settings.familyAccent,
                        }}
                      >
                        {entry.category === 'work' ? settings.workLabel : settings.familyLabel}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-sm text-slate-900 dark:text-slate-100">
                      {entry.label}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono-num text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {formatDuration(entry.minutes)}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteLog(entry.id)}
                        aria-label={`Delete log ${entry.label}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
