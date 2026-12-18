import React, { useState } from 'react';
import { Briefcase, Clock, Heart, Plus, Trash2 } from 'lucide-react';
import { BalanceSettings, TaskCategory, TaskItem, TimeLogEntry } from '../types';
import { formatDuration, formatDisplayDate } from '../store';
import { TaskListCard } from './TaskListCard';

interface CategoryFocusViewProps {
  category: TaskCategory;
  selectedDate: string;
  settings: BalanceSettings;
  tasks: TaskItem[];
  timeLogs: TimeLogEntry[];
  onToggleDone: (id: string) => void;
  onEditTask: (task: TaskItem) => void;
  onDeleteTask: (id: string) => void;
  onAddNewTask: (category: TaskCategory) => void;
  onLogTime: (category: TaskCategory, minutes: number, label: string) => void;
  onDeleteLog: (id: string) => void;
}

export const CategoryFocusView: React.FC<CategoryFocusViewProps> = ({
  category,
  selectedDate,
  settings,
  tasks,
  timeLogs,
  onToggleDone,
  onEditTask,
  onDeleteTask,
  onAddNewTask,
  onLogTime,
  onDeleteLog,
}) => {
  const [customMinutes, setCustomMinutes] = useState(45);
  const [customLabel, setCustomLabel] = useState('');

  const isWork = category === 'work';
  const label = isWork ? settings.workLabel : settings.familyLabel;
  const accent = isWork ? settings.workAccent : settings.familyAccent;
  const goalMinutes = isWork ? settings.dailyWorkGoalMinutes : settings.dailyFamilyGoalMinutes;

  const categoryTasksToday = tasks.filter((t) => t.category === category && t.date === selectedDate);
  const upcomingTasks = tasks.filter((t) => t.category === category && t.date > selectedDate);
  const todayLogs = timeLogs.filter((l) => l.category === category && l.date === selectedDate);

  const loggedMinutesToday = todayLogs.reduce((acc, l) => acc + l.minutes, 0);
  const plannedMinutesToday = categoryTasksToday.reduce((acc, t) => acc + t.durationMinutes, 0);
  const goalPct = Math.min(100, Math.round((loggedMinutesToday / Math.max(15, goalMinutes)) * 100));

  const radiusClass =
    settings.cardRadius === 'sharp'
      ? 'rounded-lg'
      : settings.cardRadius === 'soft'
      ? 'rounded-2xl'
      : 'rounded-xl';

  const handleCustomLog = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(5, Math.min(720, Number(customMinutes) || 30));
    const entryLabel =
      customLabel.trim() || (isWork ? `${label} focus block` : `${label} quality time`);
    onLogTime(category, mins, entryLabel);
    setCustomLabel('');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article
          className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{label} time logged</span>
            {isWork ? (
              <Briefcase className="h-4 w-4" style={{ color: accent }} />
            ) : (
              <Heart className="h-4 w-4" style={{ color: accent }} />
            )}
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <strong className="font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100">
              {formatDuration(loggedMinutesToday)}
            </strong>
            <span className="text-xs font-semibold" style={{ color: accent }}>
              {goalPct}% of {formatDuration(goalMinutes)} goal
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${goalPct}%`, backgroundColor: accent }}
            />
          </div>
        </article>

        <article
          className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Scheduled for {formatDisplayDate(selectedDate)}</span>
            <Clock className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <strong className="font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100">
              {formatDuration(plannedMinutesToday)}
            </strong>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {categoryTasksToday.length} scheduled blocks
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {categoryTasksToday.filter((t) => !t.done).length} remaining today
          </p>
        </article>

        <article
          className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Give time to {label.toLowerCase()}
          </div>
          <form onSubmit={handleCustomLog} className="mt-2 space-y-2.5">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={5}
                max={480}
                step={5}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                aria-label="Minutes to log"
              />
              <input
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder={isWork ? 'e.g. Deep coding' : 'e.g. Evening walk'}
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="submit"
                style={{ backgroundColor: accent }}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                Log
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[15, 30, 60, 90].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() =>
                    onLogTime(category, m, isWork ? `${label} focus (${m}m)` : `${label} moment (${m}m)`)
                  }
                  className="rounded-md border border-slate-200 px-2 py-1 text-xs font-medium tabular-nums text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  +{m >= 60 ? `${m / 60}h` : `${m}m`}
                </button>
              ))}
            </div>
          </form>
        </article>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TaskListCard
            title={`${label} schedule for ${formatDisplayDate(selectedDate)}`}
            tasks={categoryTasksToday}
            settings={settings}
            hideCategoryTabs
            emptyMessage={`No ${label.toLowerCase()} items scheduled for this date.`}
            onToggleDone={onToggleDone}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
            onAddNew={() => onAddNewTask(category)}
          />
        </div>

        <div className="space-y-5 lg:col-span-5">
          <section
            className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
          >
            <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-slate-100">
              Time Logged Today
            </h2>
            {todayLogs.length === 0 ? (
              <p className="py-4 text-sm text-slate-500 dark:text-slate-400">
                No {label.toLowerCase()} time logged yet for this day. Use quick log above to record your hours.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {todayLogs.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {entry.label}
                      </div>
                      <div className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                        {formatDuration(entry.minutes)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteLog(entry.id)}
                      aria-label={`Remove ${entry.label}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section
            className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Upcoming {label}
              </h2>
              <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                {upcomingTasks.length} items
              </span>
            </div>
            {upcomingTasks.length === 0 ? (
              <p className="py-3 text-sm text-slate-500 dark:text-slate-400">
                No upcoming {label.toLowerCase()} tasks scheduled yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {upcomingTasks.slice(0, 5).map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onEditTask(task)}
                    className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:opacity-80"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {task.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {task.date} · {formatDuration(task.durationMinutes)}
                      </div>
                    </div>
                    <span className="text-xs font-semibold" style={{ color: accent }}>
                      Edit
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
