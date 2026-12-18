export type NavTab = 'dashboard' | 'work' | 'family' | 'calendar' | 'reports' | 'customize';

export type TaskCategory = 'work' | 'family';

export type TaskPriority = 'High' | 'Medium' | 'Low' | 'Personal';

export interface TaskItem {
  id: string;
  title: string;
  category: TaskCategory;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm 24-hour format
  durationMinutes: number;
  priority: TaskPriority;
  done: boolean;
  notes: string;
}

export interface TimeLogEntry {
  id: string;
  category: TaskCategory;
  date: string; // YYYY-MM-DD
  minutes: number;
  label: string;
  createdAt: string;
}

export interface BalanceSettings {
  userName: string;
  avatarInitials: string;
  avatarBg: string;
  brandName: string;
  brandMark: string;
  greetingMode: 'auto' | 'custom';
  customGreeting: string;
  subtitleMode: 'date' | 'custom';
  customSubtitle: string;
  themeMode: 'light' | 'dark';
  workAccent: string;
  familyAccent: string;
  cardRadius: 'sharp' | 'balanced' | 'soft';
  density: 'comfortable' | 'compact';
  dailyWorkGoalMinutes: number;
  dailyFamilyGoalMinutes: number;
  maxHealthyWorkloadPct: number;
  workLabel: string;
  familyLabel: string;
  showKpiRow: boolean;
  showBalanceBar: boolean;
  showCalendarWidget: boolean;
  showQuickTimer: boolean;
  kpiLabels: {
    workload: string;
    tasks: string;
    familyTime: string;
  };
  navLabels: Record<NavTab, string>;
  visibleTabs: {
    work: boolean;
    family: boolean;
    calendar: boolean;
    reports: boolean;
  };
  metricMode: 'auto' | 'manual';
  manualMetrics: {
    workloadPct: number;
    familyMinutes: number;
  };
}

export interface ActiveTimerState {
  running: boolean;
  category: TaskCategory;
  label: string;
  startedAtMs: number | null;
  accumulatedSeconds: number;
}

export interface AppState {
  settings: BalanceSettings;
  tasks: TaskItem[];
  timeLogs: TimeLogEntry[];
  timer: ActiveTimerState;
}
