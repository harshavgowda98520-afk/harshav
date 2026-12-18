import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { BalanceSettings, TaskCategory, TaskItem } from '../types';
import { formatDisplayDate, formatDuration, formatTime12h, getLocalDateStr } from '../store';

interface CalendarPageViewProps {
  tasks: TaskItem[];
  selectedDate: string;
  settings: BalanceSettings;
  onSelectDate: (dateStr: string) => void;
  onAddNewTask: (category?: TaskCategory, dateStr?: string) => void;
  onEditTask: (task: TaskItem) => void;
  onToggleDone: (id: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarPageView: React.FC<CalendarPageViewProps> = ({
  tasks,
  selectedDate,
  settings,
  onSelectDate,
  onAddNewTask,
  onEditTask,
  onToggleDone,
}) => {
  const todayStr = getLocalDateStr();
  const [viewYear, setViewYear] = useState(() => Number(selectedDate.split('-')[0]));
  const [viewMonth, setViewMonth] = useState(() => Number(selectedDate.split('-')[1]) - 1);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const tasksByDate = useMemo(() => {
    const map = new Map<string, TaskItem[]>();
    for (const t of tasks) {
      const list = map.get(t.date) || [];
      list.push(t);
      map.set(t.date, list);
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = useMemo(() => {
    return (tasksByDate.get(selectedDate) || []).slice().sort((a, b) => a.time.localeCompare(b.time));
  }, [tasksByDate, selectedDate]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const radiusClass =
    settings.cardRadius === 'sharp'
      ? 'rounded-lg'
      : settings.cardRadius === 'soft'
      ? 'rounded-2xl'
      : 'rounded-xl';

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      <section
        className={`border border-slate-200 bg-white p-5 xl:col-span-8 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{monthLabel}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select any date to view or schedule {settings.workLabel.toLowerCase()} and{' '}
              {settings.familyLabel.toLowerCase()} blocks.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const [y, m] = todayStr.split('-').map(Number);
                setViewYear(y);
                setViewMonth(m - 1);
                onSelectDate(todayStr);
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Today
            </button>
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-slate-400 dark:text-slate-500">
          {WEEKDAYS.map((wd) => (
            <div key={wd} className="py-1.5">
              {wd}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`blank-${i}`} className="min-h-[78px] rounded-lg bg-slate-50/50 dark:bg-slate-950/30" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const dayTasks = tasksByDate.get(dateStr) || [];
            const isSelected = dateStr === selectedDate;
            const isToday = dateStr === todayStr;

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => onSelectDate(dateStr)}
                className={`flex min-h-[78px] flex-col items-stretch rounded-lg border p-2 text-left transition-colors ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50 dark:border-slate-200 dark:bg-slate-800/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    style={isToday ? { backgroundColor: settings.workAccent } : undefined}
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                      isToday
                        ? 'text-white'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {dayNum}
                  </span>
                  {dayTasks.length > 0 && (
                    <span className="font-mono-num text-[11px] text-slate-400">
                      {dayTasks.length}
                    </span>
                  )}
                </div>

                <div className="mt-1.5 space-y-1 overflow-hidden">
                  {dayTasks.slice(0, 2).map((t) => (
                    <div
                      key={t.id}
                      className="truncate text-[11px] font-medium leading-tight"
                      style={{
                        color: t.category === 'work' ? settings.workAccent : settings.familyAccent,
                      }}
                    >
                      {t.title}
                    </div>
                  ))}
                  {dayTasks.length > 2 && (
                    <div className="text-[10px] text-slate-400">+{dayTasks.length - 2} more</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section
        className={`border border-slate-200 bg-white p-5 xl:col-span-4 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {formatDisplayDate(selectedDate)}
            </h2>
            <p className="mt-0.5 font-mono-num text-xs text-slate-500 dark:text-slate-400">
              {selectedDayTasks.length} scheduled items
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAddNewTask('work', selectedDate)}
            style={{ backgroundColor: settings.workAccent }}
            className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onAddNewTask('work', selectedDate)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            + {settings.workLabel} Block
          </button>
          <button
            type="button"
            onClick={() => onAddNewTask('family', selectedDate)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            + {settings.familyLabel} Time
          </button>
        </div>

        {selectedDayTasks.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Nothing scheduled on this day yet.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {selectedDayTasks.map((task) => {
              const accent = task.category === 'work' ? settings.workAccent : settings.familyAccent;
              const catLabel = task.category === 'work' ? settings.workLabel : settings.familyLabel;
              return (
                <div key={task.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleDone(task.id)}
                      className={`text-left text-sm font-semibold ${
                        task.done
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </button>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold" style={{ color: accent }}>
                        {catLabel}
                      </span>{' '}
                      · <span className="tabular-nums">{formatTime12h(task.time)}</span> ·{' '}
                      <span className="tabular-nums">{formatDuration(task.durationMinutes)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    className="shrink-0 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  >
                    Edit
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
