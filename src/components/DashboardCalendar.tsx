import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BalanceSettings, TaskItem } from '../types';
import { getLocalDateStr } from '../store';

interface DashboardCalendarProps {
  tasks: TaskItem[];
  selectedDate: string;
  settings: BalanceSettings;
  onSelectDate: (dateStr: string) => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const DashboardCalendar: React.FC<DashboardCalendarProps> = ({
  tasks,
  selectedDate,
  settings,
  onSelectDate,
}) => {
  const todayStr = getLocalDateStr();
  const initialDate = useMemo(() => {
    const [y, m] = selectedDate.split('-').map(Number);
    return { year: y, month: m - 1 };
  }, [selectedDate]);

  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const tasksByDate = useMemo(() => {
    const map = new Map<string, { work: number; family: number }>();
    for (const t of tasks) {
      const current = map.get(t.date) || { work: 0, family: 0 };
      if (t.category === 'work') current.work += 1;
      else current.family += 1;
      map.set(t.date, current);
    }
    return map;
  }, [tasks]);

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
    <section
      className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{monthLabel}</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
        {WEEKDAYS.map((wd, idx) => (
          <div key={idx} className="py-1 font-bold text-slate-400 dark:text-slate-500">
            {wd}
          </div>
        ))}

        {Array.from({ length: firstWeekday }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const dayNum = idx + 1;
          const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedDate;
          const counts = tasksByDate.get(dateStr);

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate(dateStr)}
              style={
                isToday
                  ? { backgroundColor: settings.workAccent }
                  : counts && !isSelected
                  ? { boxShadow: `inset 0 -2px 0 ${counts.family > 0 ? settings.familyAccent : settings.workAccent}` }
                  : undefined
              }
              className={`relative flex aspect-square items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors ${
                isToday
                  ? 'font-bold text-white'
                  : isSelected
                  ? 'bg-slate-900 font-bold text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {dayNum}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span>Click any date to plan or review</span>
        {selectedDate !== todayStr && (
          <button
            type="button"
            onClick={() => {
              const [y, m] = todayStr.split('-').map(Number);
              setViewYear(y);
              setViewMonth(m - 1);
              onSelectDate(todayStr);
            }}
            className="font-semibold hover:underline"
            style={{ color: settings.workAccent }}
          >
            Jump to today
          </button>
        )}
      </div>
    </section>
  );
};
