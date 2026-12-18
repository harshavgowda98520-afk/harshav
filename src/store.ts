import { AppState, BalanceSettings, TaskItem, TimeLogEntry } from './types';

export const STORAGE_KEY = 'balance_harsha_workspace_v1';

export function getLocalDateStr(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(baseDateStr: string, offset: number): string {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  return getLocalDateStr(dt);
}

export function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${suffix}`;
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function getDefaultSettings(): BalanceSettings {
  return {
    userName: 'Harsha',
    avatarInitials: 'H',
    avatarBg: '#0f172a',
    brandName: 'Balance',
    brandMark: 'W',
    greetingMode: 'auto',
    customGreeting: 'Welcome back',
    subtitleMode: 'date',
    customSubtitle: 'Give focused time to work and presence to family',
    themeMode: 'light',
    workAccent: '#2563eb',
    familyAccent: '#ea580c',
    cardRadius: 'balanced',
    density: 'comfortable',
    dailyWorkGoalMinutes: 420, // 7h focused work target
    dailyFamilyGoalMinutes: 150, // 2h 30m dedicated family time
    maxHealthyWorkloadPct: 80,
    workLabel: 'Work',
    familyLabel: 'Family',
    showKpiRow: true,
    showBalanceBar: true,
    showCalendarWidget: true,
    showQuickTimer: true,
    kpiLabels: {
      workload: 'Workload',
      tasks: 'Tasks today',
      familyTime: 'Family time',
    },
    navLabels: {
      dashboard: 'Dashboard',
      work: 'Work',
      family: 'Family',
      calendar: 'Calendar',
      reports: 'Reports',
      customize: 'Customize',
    },
    visibleTabs: {
      work: true,
      family: true,
      calendar: true,
      reports: true,
    },
    metricMode: 'auto',
    manualMetrics: {
      workloadPct: 68,
      familyMinutes: 150,
    },
  };
}

export function createInitialState(): AppState {
  const today = getLocalDateStr();
  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);
  const threeDaysAgo = addDays(today, -3);
  const tomorrow = addDays(today, 1);
  const plusThree = addDays(today, 3);
  const plusSeven = addDays(today, 7);

  const tasks: TaskItem[] = [
    {
      id: 't-1',
      title: 'Morning team stand-up',
      category: 'work',
      date: today,
      time: '09:00',
      durationMinutes: 45,
      priority: 'Medium',
      done: true,
      notes: 'Sync sprint milestones and clear blockers.',
    },
    {
      id: 't-2',
      title: 'Project proposal review',
      category: 'work',
      date: today,
      time: '10:30',
      durationMinutes: 120,
      priority: 'High',
      done: true,
      notes: 'Finalize Q1 architecture scope and delivery timeline.',
    },
    {
      id: 't-3',
      title: 'Prepare for client meeting',
      category: 'work',
      date: today,
      time: '14:00',
      durationMinutes: 120,
      priority: 'High',
      done: false,
      notes: 'Walk through roadmap slides and budget assumptions.',
    },
    {
      id: 't-4',
      title: 'Pick up groceries',
      category: 'family',
      date: today,
      time: '17:30',
      durationMinutes: 45,
      priority: 'Medium',
      done: false,
      notes: 'Fresh vegetables, fruits, and snacks for the weekend.',
    },
    {
      id: 't-5',
      title: 'Dinner with family',
      category: 'family',
      date: today,
      time: '19:00',
      durationMinutes: 105,
      priority: 'Personal',
      done: false,
      notes: 'Phone-free evening dinner and catch-up at home.',
    },
    {
      id: 't-6',
      title: 'Weekly sprint planning',
      category: 'work',
      date: tomorrow,
      time: '09:30',
      durationMinutes: 90,
      priority: 'High',
      done: false,
      notes: 'Assign tasks and balance workload before noon.',
    },
    {
      id: 't-7',
      title: 'Evening park walk with family',
      category: 'family',
      date: tomorrow,
      time: '18:00',
      durationMinutes: 60,
      priority: 'Personal',
      done: false,
      notes: 'Unwind outdoors after wrapping up work.',
    },
    {
      id: 't-8',
      title: 'Architecture deep-dive',
      category: 'work',
      date: plusThree,
      time: '11:00',
      durationMinutes: 150,
      priority: 'High',
      done: false,
      notes: 'Review system performance metrics.',
    },
    {
      id: 't-9',
      title: 'Family movie night',
      category: 'family',
      date: plusSeven,
      time: '20:00',
      durationMinutes: 120,
      priority: 'Personal',
      done: false,
      notes: 'Homemade dinner & family film night.',
    },
    {
      id: 't-10',
      title: 'Code review & documentation',
      category: 'work',
      date: yesterday,
      time: '11:00',
      durationMinutes: 240,
      priority: 'Medium',
      done: true,
      notes: 'Completed PR reviews.',
    },
    {
      id: 't-11',
      title: 'Family dinner & games',
      category: 'family',
      date: yesterday,
      time: '19:00',
      durationMinutes: 135,
      priority: 'Personal',
      done: true,
      notes: 'Board games after dinner.',
    },
    {
      id: 't-12',
      title: 'Client demo prep',
      category: 'work',
      date: twoDaysAgo,
      time: '10:00',
      durationMinutes: 360,
      priority: 'High',
      done: true,
      notes: 'Delivered live demo.',
    },
    {
      id: 't-13',
      title: 'Evening call with parents',
      category: 'family',
      date: twoDaysAgo,
      time: '19:30',
      durationMinutes: 90,
      priority: 'Personal',
      done: true,
      notes: 'Caught up on weekend plans.',
    },
    {
      id: 't-14',
      title: 'Quarterly roadmap draft',
      category: 'work',
      date: threeDaysAgo,
      time: '09:30',
      durationMinutes: 390,
      priority: 'High',
      done: true,
      notes: 'Submitted draft to stakeholders.',
    },
    {
      id: 't-15',
      title: 'Grocery & cooking together',
      category: 'family',
      date: threeDaysAgo,
      time: '18:00',
      durationMinutes: 120,
      priority: 'Personal',
      done: true,
      notes: 'Prepared dinner at home.',
    },
  ];

  const timeLogs: TimeLogEntry[] = [
    {
      id: 'log-1',
      category: 'work',
      date: today,
      minutes: 165,
      label: 'Morning stand-up & proposal review',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'log-2',
      category: 'family',
      date: today,
      minutes: 45,
      label: 'Morning breakfast & tea together',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'log-3',
      category: 'work',
      date: yesterday,
      minutes: 390,
      label: 'Focused work blocks',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'log-4',
      category: 'family',
      date: yesterday,
      minutes: 150,
      label: 'Dinner & family time',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'log-5',
      category: 'work',
      date: twoDaysAgo,
      minutes: 420,
      label: 'Client demo & sprint delivery',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'log-6',
      category: 'family',
      date: twoDaysAgo,
      minutes: 110,
      label: 'Evening family call & dinner',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'log-7',
      category: 'work',
      date: threeDaysAgo,
      minutes: 405,
      label: 'Quarterly roadmap planning',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'log-8',
      category: 'family',
      date: threeDaysAgo,
      minutes: 135,
      label: 'Cooking dinner together',
      createdAt: new Date().toISOString(),
    },
  ];

  return {
    settings: getDefaultSettings(),
    tasks,
    timeLogs,
    timer: {
      running: false,
      category: 'work',
      label: 'Deep work focus block',
      startedAtMs: null,
      accumulatedSeconds: 0,
    },
  };
}

export function loadState(): AppState {
  const fallback = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = getDefaultSettings();
    return {
      settings: {
        ...defaults,
        ...(parsed.settings ?? {}),
        kpiLabels: {
          ...defaults.kpiLabels,
          ...(parsed.settings?.kpiLabels ?? {}),
        },
        navLabels: {
          ...defaults.navLabels,
          ...(parsed.settings?.navLabels ?? {}),
        },
        visibleTabs: {
          ...defaults.visibleTabs,
          ...(parsed.settings?.visibleTabs ?? {}),
        },
        manualMetrics: {
          ...defaults.manualMetrics,
          ...(parsed.settings?.manualMetrics ?? {}),
        },
      },
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      timeLogs: Array.isArray(parsed.timeLogs) ? parsed.timeLogs : fallback.timeLogs,
      timer: parsed.timer ?? fallback.timer,
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}
