import React, { useState } from 'react';
import { Copy, Check, Download, RotateCcw, Upload } from 'lucide-react';
import { AppState, BalanceSettings } from '../types';
import { formatDuration } from '../store';

interface CustomizeStudioViewProps {
  state: AppState;
  onUpdateSettings: (patch: Partial<BalanceSettings>) => void;
  onImportState: (next: AppState) => void;
  onResetDefaults: () => void;
}

const WORK_COLOR_SWATCHES = ['#2563eb', '#4f46e5', '#0f766e', '#059669', '#0f172a', '#7c3aed'];
const FAMILY_COLOR_SWATCHES = ['#ea580c', '#e11d48', '#d97706', '#0d9488', '#16a34a', '#db2777'];
const AVATAR_COLOR_SWATCHES = ['#0f172a', '#2563eb', '#059669', '#ea580c', '#4f46e5', '#334155'];

export const CustomizeStudioView: React.FC<CustomizeStudioViewProps> = ({
  state,
  onUpdateSettings,
  onImportState,
  onResetDefaults,
}) => {
  const { settings } = state;
  const [activePanel, setActivePanel] = useState<'identity' | 'appearance' | 'goals' | 'inspector'>(
    'identity'
  );
  const [jsonDraft, setJsonDraft] = useState(() => JSON.stringify(state, null, 2));
  const [jsonStatus, setJsonStatus] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const radiusClass =
    settings.cardRadius === 'sharp'
      ? 'rounded-lg'
      : settings.cardRadius === 'soft'
      ? 'rounded-2xl'
      : 'rounded-xl';

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(state, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setJsonStatus('Unable to copy automatically; select and copy from the editor.');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${settings.userName.toLowerCase()}-balance-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonDraft) as AppState;
      if (!parsed.settings || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.timeLogs)) {
        setJsonStatus('Invalid structure: JSON must include settings, tasks, and timeLogs.');
        return;
      }
      onImportState(parsed);
      setJsonStatus('Workspace configuration applied successfully.');
    } catch {
      setJsonStatus('Syntax error in JSON. Please check formatting before applying.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
          {(
            [
              { id: 'identity', label: 'Profile & Labels' },
              { id: 'appearance', label: 'Theme & Layout' },
              { id: 'goals', label: 'Work & Family Targets' },
              { id: 'inspector', label: 'Full Config Inspector' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActivePanel(tab.id);
                if (tab.id === 'inspector') {
                  setJsonDraft(JSON.stringify(state, null, 2));
                  setJsonStatus('');
                }
              }}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                activePanel === tab.id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset to Harsha Defaults
        </button>
      </div>

      {activePanel === 'identity' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section
            className={`border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Personal Profile & Header
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Display Name
                </label>
                <input
                  type="text"
                  value={settings.userName}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    onUpdateSettings({
                      userName: nextName,
                      avatarInitials: nextName.trim() ? nextName.trim().slice(0, 2).toUpperCase() : 'H',
                    });
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Avatar Initials
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={settings.avatarInitials}
                  onChange={(e) => onUpdateSettings({ avatarInitials: e.target.value.toUpperCase() })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                Avatar Color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {AVATAR_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onUpdateSettings({ avatarBg: hex })}
                    style={{ backgroundColor: hex }}
                    className={`h-8 w-8 rounded-full transition-transform ${
                      settings.avatarBg === hex ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900' : ''
                    }`}
                    aria-label={`Select avatar color ${hex}`}
                  />
                ))}
                <input
                  type="color"
                  value={settings.avatarBg}
                  onChange={(e) => onUpdateSettings({ avatarBg: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded border border-slate-200 bg-transparent p-0.5 dark:border-slate-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Greeting Mode
                </label>
                <select
                  value={settings.greetingMode}
                  onChange={(e) =>
                    onUpdateSettings({ greetingMode: e.target.value as 'auto' | 'custom' })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="auto">Automatic (Morning / Afternoon / Evening)</option>
                  <option value="custom">Custom greeting text</option>
                </select>
              </div>

              {settings.greetingMode === 'custom' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Custom Greeting Prefix
                  </label>
                  <input
                    type="text"
                    value={settings.customGreeting}
                    onChange={(e) => onUpdateSettings({ customGreeting: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Header Subtitle
                </label>
                <select
                  value={settings.subtitleMode}
                  onChange={(e) =>
                    onUpdateSettings({ subtitleMode: e.target.value as 'date' | 'custom' })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="date">Show selected date</option>
                  <option value="custom">Custom personal motto</option>
                </select>
              </div>

              {settings.subtitleMode === 'custom' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Custom Motto / Subtitle
                  </label>
                  <input
                    type="text"
                    value={settings.customSubtitle}
                    onChange={(e) => onUpdateSettings({ customSubtitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              )}
            </div>
          </section>

          <section
            className={`border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Brand, Sidebar & Area Names
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Workspace Brand Name
                </label>
                <input
                  type="text"
                  value={settings.brandName}
                  onChange={(e) => onUpdateSettings({ brandName: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Brand Icon Letter
                </label>
                <input
                  type="text"
                  maxLength={2}
                  value={settings.brandMark}
                  onChange={(e) => onUpdateSettings({ brandMark: e.target.value.toUpperCase() })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Work Area Label
                </label>
                <input
                  type="text"
                  value={settings.workLabel}
                  onChange={(e) => onUpdateSettings({ workLabel: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Family Area Label
                </label>
                <input
                  type="text"
                  value={settings.familyLabel}
                  onChange={(e) => onUpdateSettings({ familyLabel: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                Sidebar Navigation Labels & Visibility
              </label>
              <div className="space-y-2">
                {(['dashboard', 'work', 'family', 'calendar', 'reports', 'customize'] as const).map(
                  (tabKey) => {
                    const isToggleable =
                      tabKey !== 'dashboard' && tabKey !== 'customize';
                    const isVisible = isToggleable
                      ? settings.visibleTabs[tabKey as keyof typeof settings.visibleTabs]
                      : true;

                    return (
                      <div key={tabKey} className="flex items-center gap-3">
                        <input
                          type="text"
                          value={settings.navLabels[tabKey]}
                          onChange={(e) =>
                            onUpdateSettings({
                              navLabels: { ...settings.navLabels, [tabKey]: e.target.value },
                            })
                          }
                          className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        />
                        {isToggleable ? (
                          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                            <input
                              type="checkbox"
                              checked={isVisible}
                              onChange={(e) =>
                                onUpdateSettings({
                                  visibleTabs: {
                                    ...settings.visibleTabs,
                                    [tabKey]: e.target.checked,
                                  },
                                })
                              }
                              className="h-4 w-4 rounded accent-blue-600"
                            />
                            Visible
                          </label>
                        ) : (
                          <span className="text-xs text-slate-400">Always on</span>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {activePanel === 'appearance' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section
            className={`border border-slate-200 bg-white p-5 space-y-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Color Palette & Mode
            </h2>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                Color Theme
              </label>
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ themeMode: 'light' })}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                    settings.themeMode === 'light'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Light Canvas
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ themeMode: 'dark' })}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                    settings.themeMode === 'dark'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Dark Slate
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                Primary & {settings.workLabel} Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {WORK_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onUpdateSettings({ workAccent: hex })}
                    style={{ backgroundColor: hex }}
                    className={`h-8 w-8 rounded-full ${
                      settings.workAccent === hex
                        ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                        : ''
                    }`}
                    aria-label={`Select work accent ${hex}`}
                  />
                ))}
                <input
                  type="color"
                  value={settings.workAccent}
                  onChange={(e) => onUpdateSettings({ workAccent: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded border border-slate-200 bg-transparent p-0.5 dark:border-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                {settings.familyLabel} Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {FAMILY_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onUpdateSettings({ familyAccent: hex })}
                    style={{ backgroundColor: hex }}
                    className={`h-8 w-8 rounded-full ${
                      settings.familyAccent === hex
                        ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                        : ''
                    }`}
                    aria-label={`Select family accent ${hex}`}
                  />
                ))}
                <input
                  type="color"
                  value={settings.familyAccent}
                  onChange={(e) => onUpdateSettings({ familyAccent: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded border border-slate-200 bg-transparent p-0.5 dark:border-slate-700"
                />
              </div>
            </div>
          </section>

          <section
            className={`border border-slate-200 bg-white p-5 space-y-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Surface Geometry & Dashboard Sections
            </h2>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                Card Corner Style
              </label>
              <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(['sharp', 'balanced', 'soft'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onUpdateSettings({ cardRadius: r })}
                    className={`rounded-md py-2 text-xs font-semibold capitalize transition-colors ${
                      settings.cardRadius === r
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                List Density
              </label>
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(['comfortable', 'compact'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onUpdateSettings({ density: d })}
                    className={`rounded-md py-2 text-xs font-semibold capitalize transition-colors ${
                      settings.density === d
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Dashboard Modules
              </div>
              {(
                [
                  { key: 'showKpiRow', label: 'Show 3 Metric Cards (Workload, Tasks, Family Time)' },
                  { key: 'showBalanceBar', label: 'Show Daily Work vs Family Time Split Bar' },
                  { key: 'showQuickTimer', label: 'Show Live Work & Family Session Timer' },
                  { key: 'showCalendarWidget', label: 'Show Calendar Widget on Dashboard' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between text-sm text-slate-700 dark:text-slate-300"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={settings[item.key]}
                    onChange={(e) => onUpdateSettings({ [item.key]: e.target.checked })}
                    className="h-4 w-4 rounded accent-blue-600"
                  />
                </label>
              ))}
            </div>
          </section>
        </div>
      )}

      {activePanel === 'goals' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section
            className={`border border-slate-200 bg-white p-5 space-y-5 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Daily Work & Family Time Goals
            </h2>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">
                  Daily {settings.workLabel} Target
                </span>
                <span className="font-mono-num" style={{ color: settings.workAccent }}>
                  {formatDuration(settings.dailyWorkGoalMinutes)}
                </span>
              </div>
              <input
                type="range"
                min={60}
                max={720}
                step={30}
                value={settings.dailyWorkGoalMinutes}
                onChange={(e) =>
                  onUpdateSettings({ dailyWorkGoalMinutes: Number(e.target.value) })
                }
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">
                  Daily {settings.familyLabel} Time Goal
                </span>
                <span className="font-mono-num" style={{ color: settings.familyAccent }}>
                  {formatDuration(settings.dailyFamilyGoalMinutes)}
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={480}
                step={15}
                value={settings.dailyFamilyGoalMinutes}
                onChange={(e) =>
                  onUpdateSettings({ dailyFamilyGoalMinutes: Number(e.target.value) })
                }
                className="w-full accent-orange-600"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">
                  Healthy Workload Threshold
                </span>
                <span className="font-mono-num text-slate-900 dark:text-slate-100">
                  {settings.maxHealthyWorkloadPct}%
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={100}
                step={5}
                value={settings.maxHealthyWorkloadPct}
                onChange={(e) =>
                  onUpdateSettings({ maxHealthyWorkloadPct: Number(e.target.value) })
                }
                className="w-full accent-slate-800 dark:accent-slate-200"
              />
            </div>
          </section>

          <section
            className={`border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              KPI Card Labels & Metric Calculation
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Metric 1 Label
                </label>
                <input
                  type="text"
                  value={settings.kpiLabels.workload}
                  onChange={(e) =>
                    onUpdateSettings({
                      kpiLabels: { ...settings.kpiLabels, workload: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Metric 2 Label
                </label>
                <input
                  type="text"
                  value={settings.kpiLabels.tasks}
                  onChange={(e) =>
                    onUpdateSettings({
                      kpiLabels: { ...settings.kpiLabels, tasks: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Metric 3 Label
                </label>
                <input
                  type="text"
                  value={settings.kpiLabels.familyTime}
                  onChange={(e) =>
                    onUpdateSettings({
                      kpiLabels: { ...settings.kpiLabels, familyTime: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                Metric Source Mode
              </label>
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ metricMode: 'auto' })}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                    settings.metricMode === 'auto'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Auto from Tasks & Logs
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ metricMode: 'manual' })}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                    settings.metricMode === 'manual'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Manual Override
                </button>
              </div>
            </div>

            {settings.metricMode === 'manual' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Manual Workload (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={150}
                    value={settings.manualMetrics.workloadPct}
                    onChange={(e) =>
                      onUpdateSettings({
                        manualMetrics: {
                          ...settings.manualMetrics,
                          workloadPct: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm tabular-nums text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Manual Family Time (min)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={720}
                    step={15}
                    value={settings.manualMetrics.familyMinutes}
                    onChange={(e) =>
                      onUpdateSettings({
                        manualMetrics: {
                          ...settings.manualMetrics,
                          familyMinutes: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm tabular-nums text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {activePanel === 'inspector' && (
        <section
          className={`border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900 ${radiusClass}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Complete Workspace Configuration & Data (JSON)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Inspect, edit, export, or restore every single setting, task, and time log in one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                Export File
              </button>
              <button
                type="button"
                onClick={handleApplyJson}
                style={{ backgroundColor: settings.workAccent }}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Upload className="h-3.5 w-3.5" />
                Apply Changes
              </button>
            </div>
          </div>

          {jsonStatus && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {jsonStatus}
            </div>
          )}

          <textarea
            value={jsonDraft}
            onChange={(e) => setJsonDraft(e.target.value)}
            rows={18}
            spellCheck={false}
            className="font-mono-num w-full rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </section>
      )}
    </div>
  );
};
