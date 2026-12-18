import React, { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { BalanceSettings, TaskCategory, TaskItem } from '../types';
import { formatDuration, formatTime12h } from '../store';

interface TaskListCardProps {
  title: string;
  tasks: TaskItem[];
  settings: BalanceSettings;
  defaultFilter?: 'all' | TaskCategory;
  hideCategoryTabs?: boolean;
  emptyMessage?: string;
  onToggleDone: (id: string) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (id: string) => void;
  onAddNew: (category?: TaskCategory) => void;
}

export const TaskListCard: React.FC<TaskListCardProps> = ({
  title,
  tasks,
  settings,
  defaultFilter = 'all',
  hideCategoryTabs = false,
  emptyMessage = 'No tasks scheduled for this view yet.',
  onToggleDone,
  onEdit,
  onDelete,
  onAddNew,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | TaskCategory>(defaultFilter);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [query, setQuery] = useState('');

  const radiusClass =
    settings.cardRadius === 'sharp'
      ? 'rounded-lg'
      : settings.cardRadius === 'soft'
      ? 'rounded-2xl'
      : 'rounded-xl';

  const padClass = settings.density === 'compact' ? 'p-4' : 'p-5';

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        if (!hideCategoryTabs && categoryFilter !== 'all' && t.category !== categoryFilter) {
          return false;
        }
        if (statusFilter === 'pending' && t.done) return false;
        if (statusFilter === 'done' && !t.done) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          return (
            t.title.toLowerCase().includes(q) ||
            (t.notes && t.notes.toLowerCase().includes(q)) ||
            t.priority.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        return a.time.localeCompare(b.time);
      });
  }, [tasks, categoryFilter, hideCategoryTabs, statusFilter, query]);

  const completedCount = tasks.filter((t) => t.done).length;

  return (
    <section
      className={`border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${radiusClass} ${padClass}`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h2>
          <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {completedCount} of {tasks.length} completed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!hideCategoryTabs && (
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(['all', 'work', 'family'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCategoryFilter(tab)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === tab
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'work' ? settings.workLabel : settings.familyLabel}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(['all', 'pending', 'done'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter tasks by title or note..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
        />
      </div>

      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">{emptyMessage}</p>
          <button
            type="button"
            onClick={() => onAddNew(categoryFilter === 'family' ? 'family' : 'work')}
            style={{ backgroundColor: settings.workAccent }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Add task
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {filteredTasks.map((task) => {
            const accentColor =
              task.category === 'work' ? settings.workAccent : settings.familyAccent;
            const categoryText =
              task.category === 'work' ? settings.workLabel : settings.familyLabel;

            return (
              <div
                key={task.id}
                className={`group flex items-start justify-between gap-3 ${
                  settings.density === 'compact' ? 'py-2.5' : 'py-3.5'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleDone(task.id)}
                    aria-label={task.done ? `Mark ${task.title} pending` : `Mark ${task.title} done`}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
                      task.done
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 hover:border-slate-500 dark:border-slate-600 dark:hover:border-slate-400'
                    }`}
                  >
                    {task.done && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-semibold leading-snug ${
                        task.done
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold" style={{ color: accentColor }}>
                        {categoryText}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatTime12h(task.time)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatDuration(task.durationMinutes)}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          task.done
                            ? 'font-medium text-emerald-600 dark:text-emerald-400'
                            : task.priority === 'High'
                            ? 'font-medium text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {task.done ? 'Done' : `${task.priority} priority`}
                      </span>
                    </div>

                    {task.notes && (
                      <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                        {task.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(task)}
                    aria-label={`Edit ${task.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(task.id)}
                    aria-label={`Delete ${task.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
