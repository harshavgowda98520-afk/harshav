import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  Calendar as CalendarIcon,
  Heart,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import {
  ActiveTimerState,
  AppState,
  BalanceSettings,
  NavTab,
  TaskCategory,
  TaskItem,
} from './types';
import {
  createInitialState,
  formatDisplayDate,
  formatDuration,
  getLocalDateStr,
  loadState,
  saveState,
} from './store';
import { TaskModal } from './components/TaskModal';
import { TaskListCard } from './components/TaskListCard';
import { TimeBalanceBar } from './components/TimeBalanceBar';
import { DashboardCalendar } from './components/DashboardCalendar';
import { CategoryFocusView } from './components/CategoryFocusView';
import { CalendarPageView } from './components/CalendarPageView';
import { ReportsView } from './components/ReportsView';
import { CustomizeStudioView } from './components/CustomizeStudioView';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateStr());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [modalDefaultCategory, setModalDefaultCategory] = useState<TaskCategory>('work');
  const [modalDefaultDate, setModalDefaultDate] = useState<string>(() => getLocalDateStr());

  // Sync theme class on <html> and persist state
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveState(state);
  }, [state]);

  const { settings, tasks, timeLogs, timer } = state;

  const updateSettings = (patch: Partial<BalanceSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const handleOpenAddModal = (category: TaskCategory = 'work', dateStr?: string) => {
    setEditingTask(null);
    setModalDefaultCategory(category);
    setModalDefaultDate(dateStr || selectedDate);
    setModalOpen(true);
  };

  const handleOpenEditModal = (task: TaskItem) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = (payload: Omit<TaskItem, 'id'>, existingId?: string) => {
    setState((prev) => {
      if (existingId) {
        return {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === existingId ? { ...payload, id: existingId } : t)),
        };
      }
      const newTask: TaskItem = {
        ...payload,
        id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      return {
        ...prev,
        tasks: [newTask, ...prev.tasks],
      };
    });
  };

  const handleDeleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const handleToggleDone = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const handleLogTime = (category: TaskCategory, minutes: number, label: string) => {
    const newEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      date: selectedDate,
      minutes,
      label,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      timeLogs: [newEntry, ...prev.timeLogs],
    }));
  };

  const handleDeleteLog = (id: string) => {
    setState((prev) => ({
      ...prev,
      timeLogs: prev.timeLogs.filter((l) => l.id !== id),
    }));
  };

  const handleTimerChange = (nextTimer: ActiveTimerState) => {
    setState((prev) => ({
      ...prev,
      timer: nextTimer,
    }));
  };

  const handleResetDefaults = () => {
    const fresh = createInitialState();
    setState(fresh);
    setSelectedDate(getLocalDateStr());
  };

  const tasksForSelectedDate = useMemo(
    () => tasks.filter((t) => t.date === selectedDate),
    [tasks, selectedDate]
  );

  const workMinutesToday = useMemo(() => {
    const fromLogs = timeLogs
      .filter((l) => l.date === selectedDate && l.category === 'work')
      .reduce((sum, l) => sum + l.minutes, 0);
    const fromDoneTasks = tasksForSelectedDate
      .filter((t) => t.category === 'work' && t.done)
      .reduce((sum, t) => sum + t.durationMinutes, 0);
    return Math.max(fromLogs, fromDoneTasks);
  }, [timeLogs, selectedDate, tasksForSelectedDate]);

  const familyMinutesToday = useMemo(() => {
    const fromLogs = timeLogs
      .filter((l) => l.date === selectedDate && l.category === 'family')
      .reduce((sum, l) => sum + l.minutes, 0);
    const fromDoneTasks = tasksForSelectedDate
      .filter((t) => t.category === 'family' && t.done)
      .reduce((sum, t) => sum + t.durationMinutes, 0);
    return Math.max(fromLogs, fromDoneTasks);
  }, [timeLogs, selectedDate, tasksForSelectedDate]);

  const computedWorkloadPct = useMemo(() => {
    const plannedWork = tasksForSelectedDate
      .filter((t) => t.category === 'work')
      .reduce((sum, t) => sum + t.durationMinutes, 0);
    const activeWork = Math.max(plannedWork, workMinutesToday);
    return Math.min(
      140,
      Math.round((activeWork / Math.max(60, settings.dailyWorkGoalMinutes)) * 100)
    );
  }, [tasksForSelectedDate, workMinutesToday, settings.dailyWorkGoalMinutes]);

  const displayWorkloadPct =
    settings.metricMode === 'manual' ? settings.manualMetrics.workloadPct : computedWorkloadPct;
  const displayFamilyMinutes =
    settings.metricMode === 'manual'
      ? settings.manualMetrics.familyMinutes
      : familyMinutesToday;

  const pendingTasksToday = tasksForSelectedDate.filter((t) => !t.done).length;
  const highPriorityPending = tasksForSelectedDate.filter(
    (t) => !t.done && (t.priority === 'High' || t.priority === 'Medium')
  ).length;

  const workloadHealthy = displayWorkloadPct <= settings.maxHealthyWorkloadPct;
  const familyOnTrack = displayFamilyMinutes >= settings.dailyFamilyGoalMinutes * 0.6;

  const navItems: { id: NavTab; icon: React.ReactNode; visible: boolean }[] = [
    { id: 'dashboard', icon: <LayoutDashboard className="h-4 w-4" />, visible: true },
    { id: 'work', icon: <Briefcase className="h-4 w-4" />, visible: settings.visibleTabs.work },
    { id: 'family', icon: <Heart className="h-4 w-4" />, visible: settings.visibleTabs.family },
    {
      id: 'calendar',
      icon: <CalendarIcon className="h-4 w-4" />,
      visible: settings.visibleTabs.calendar,
    },
    { id: 'reports', icon: <BarChart3 className="h-4 w-4" />, visible: settings.visibleTabs.reports },
    { id: 'customize', icon: <SlidersHorizontal className="h-4 w-4" />, visible: true },
  ];

  const greetingText =
    settings.greetingMode === 'custom'
      ? `${settings.customGreeting}, ${settings.userName}`
      : `${getTimeGreeting()}, ${settings.userName}`;

  const subtitleText =
    settings.subtitleMode === 'custom' ? settings.customSubtitle : formatDisplayDate(selectedDate);

  const radiusClass =
    settings.cardRadius === 'sharp'
      ? 'rounded-lg'
      : settings.cardRadius === 'soft'
      ? 'rounded-2xl'
      : 'rounded-xl';

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-slate-900 dark:bg-[#0b1120] dark:text-slate-100">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[248px_1fr]">
        {/* Desktop Sidebar */}
        <aside className="hidden border-r border-slate-200 bg-white px-5 py-7 lg:flex lg:flex-col lg:justify-between dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="mb-8 flex items-center gap-3 px-1">
              <span
                style={{ backgroundColor: settings.workAccent }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white"
              >
                {settings.brandMark || 'W'}
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                {settings.brandName || 'Balance'}
              </span>
            </div>

            <nav className="space-y-1.5" aria-label="Main navigation">
              {navItems
                .filter((item) => item.visible)
                .map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      style={
                        isActive
                          ? {
                              color: settings.workAccent,
                              backgroundColor:
                                settings.themeMode === 'dark'
                                  ? 'rgba(37, 99, 235, 0.14)'
                                  : '#eff6ff',
                            }
                          : undefined
                      }
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors whitespace-nowrap ${
                        isActive
                          ? 'font-bold'
                          : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                      }`}
                    >
                      {item.icon}
                      <span>{settings.navLabels[item.id]}</span>
                    </button>
                  );
                })}
            </nav>
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  themeMode: settings.themeMode === 'light' ? 'dark' : 'light',
                })
              }
              className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <span>{settings.themeMode === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
              {settings.themeMode === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/50"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 flex w-72 flex-col justify-between bg-white p-5 dark:bg-slate-900">
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      style={{ backgroundColor: settings.workAccent }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-extrabold text-white"
                    >
                      {settings.brandMark || 'W'}
                    </span>
                    <span className="font-display text-lg font-extrabold text-slate-900 dark:text-slate-100">
                      {settings.brandName || 'Balance'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {navItems
                    .filter((item) => item.visible)
                    .map((item) => {
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileMenuOpen(false);
                          }}
                          style={isActive ? { color: settings.workAccent } : undefined}
                          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm ${
                            isActive
                              ? 'bg-blue-50 font-bold dark:bg-blue-950/40'
                              : 'font-medium text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {item.icon}
                          <span>{settings.navLabels[item.id]}</span>
                        </button>
                      );
                    })}
                </nav>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    themeMode: settings.themeMode === 'light' ? 'dark' : 'light',
                  })
                }
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-300"
              >
                <span>{settings.themeMode === 'light' ? 'Switch to Dark' : 'Switch to Light'}</span>
                {settings.themeMode === 'light' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="min-w-0 px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
          <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
                  {activeTab === 'dashboard'
                    ? greetingText
                    : `${settings.userName} · ${settings.navLabels[activeTab]}`}
                </h1>
                <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitleText}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleOpenAddModal(activeTab === 'family' ? 'family' : 'work', selectedDate)
                }
                style={{ backgroundColor: settings.workAccent }}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                Add task
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('customize')}
                style={{ backgroundColor: settings.avatarBg }}
                title={`Customize ${settings.userName}'s profile & workspace`}
                aria-label={`Open customize settings for ${settings.userName}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white transition-transform hover:scale-105"
              >
                {settings.avatarInitials || 'H'}
              </button>
            </div>
          </header>

          {activeTab === 'dashboard' && (
            <div className="space-y-5">
              {settings.showKpiRow && (
                <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <article
                    className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
                  >
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {settings.kpiLabels.workload}
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <strong className="font-mono-num text-3xl font-bold text-slate-900 dark:text-slate-100">
                        {displayWorkloadPct}%
                      </strong>
                      <span
                        className={`text-xs font-semibold ${
                          workloadHealthy
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {workloadHealthy ? 'Balanced' : 'Heavy load'}
                      </span>
                    </div>
                  </article>

                  <article
                    className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
                  >
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {settings.kpiLabels.tasks}
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <strong className="font-mono-num text-3xl font-bold text-slate-900 dark:text-slate-100">
                        {tasksForSelectedDate.length}
                      </strong>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: pendingTasksToday > 0 ? settings.familyAccent : '#16a34a' }}
                      >
                        {pendingTasksToday > 0
                          ? `${highPriorityPending || pendingTasksToday} remaining`
                          : 'All clear'}
                      </span>
                    </div>
                  </article>

                  <article
                    className={`border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
                  >
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {settings.kpiLabels.familyTime}
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <strong className="font-mono-num text-3xl font-bold text-slate-900 dark:text-slate-100">
                        {formatDuration(displayFamilyMinutes)}
                      </strong>
                      <span
                        className={`text-xs font-semibold ${
                          familyOnTrack
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {familyOnTrack ? 'On track' : 'Needs focus'}
                      </span>
                    </div>
                  </article>
                </section>
              )}

              {(settings.showBalanceBar || settings.showQuickTimer) && (
                <TimeBalanceBar
                  settings={settings}
                  workMinutesToday={workMinutesToday}
                  familyMinutesToday={familyMinutesToday}
                  timer={timer}
                  onQuickLog={handleLogTime}
                  onTimerChange={handleTimerChange}
                  onCommitTimer={handleLogTime}
                />
              )}

              <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className={settings.showCalendarWidget ? 'lg:col-span-7' : 'lg:col-span-12'}>
                  <TaskListCard
                    title={
                      selectedDate === getLocalDateStr()
                        ? "Today's plan"
                        : `Plan for ${formatDisplayDate(selectedDate)}`
                    }
                    tasks={tasksForSelectedDate}
                    settings={settings}
                    onToggleDone={handleToggleDone}
                    onEdit={handleOpenEditModal}
                    onDelete={handleDeleteTask}
                    onAddNew={(cat) => handleOpenAddModal(cat || 'work', selectedDate)}
                  />
                </div>

                {settings.showCalendarWidget && (
                  <div className="lg:col-span-5">
                    <DashboardCalendar
                      tasks={tasks}
                      selectedDate={selectedDate}
                      settings={settings}
                      onSelectDate={setSelectedDate}
                    />
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === 'work' && (
            <CategoryFocusView
              category="work"
              selectedDate={selectedDate}
              settings={settings}
              tasks={tasks}
              timeLogs={timeLogs}
              onToggleDone={handleToggleDone}
              onEditTask={handleOpenEditModal}
              onDeleteTask={handleDeleteTask}
              onAddNewTask={(cat) => handleOpenAddModal(cat, selectedDate)}
              onLogTime={handleLogTime}
              onDeleteLog={handleDeleteLog}
            />
          )}

          {activeTab === 'family' && (
            <CategoryFocusView
              category="family"
              selectedDate={selectedDate}
              settings={settings}
              tasks={tasks}
              timeLogs={timeLogs}
              onToggleDone={handleToggleDone}
              onEditTask={handleOpenEditModal}
              onDeleteTask={handleDeleteTask}
              onAddNewTask={(cat) => handleOpenAddModal(cat, selectedDate)}
              onLogTime={handleLogTime}
              onDeleteLog={handleDeleteLog}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarPageView
              tasks={tasks}
              selectedDate={selectedDate}
              settings={settings}
              onSelectDate={setSelectedDate}
              onAddNewTask={(cat, dt) => handleOpenAddModal(cat || 'work', dt || selectedDate)}
              onEditTask={handleOpenEditModal}
              onToggleDone={handleToggleDone}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              settings={settings}
              tasks={tasks}
              timeLogs={timeLogs}
              onDeleteLog={handleDeleteLog}
            />
          )}

          {activeTab === 'customize' && (
            <CustomizeStudioView
              state={state}
              onUpdateSettings={updateSettings}
              onImportState={(next) => setState(next)}
              onResetDefaults={handleResetDefaults}
            />
          )}
        </main>
      </div>

      <TaskModal
        open={modalOpen}
        editingTask={editingTask}
        defaultCategory={modalDefaultCategory}
        defaultDate={modalDefaultDate}
        settings={settings}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />
    </div>
  );
}
