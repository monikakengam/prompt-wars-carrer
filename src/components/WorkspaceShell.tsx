import React, { useState } from "react";
import {
  BookOpen,
  Briefcase,
  Compass,
  FileText,
  FolderGit2,
  Home,
  LayoutDashboard,
  Map,
  Menu,
  MessageSquareCode,
  Moon,
  RotateCcw,
  Sun,
  Trophy,
  X,
} from "lucide-react";
import { useCareerOS } from "../context/CareerOSContext";
import { PRESET_CAREER_TRACKS } from "../data/careerTracks";
import { ModuleId } from "../types/careeros";

const NAV_ITEMS: Array<{
  id: ModuleId;
  label: string;
  breadcrumb: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "dashboard", label: "Smart Dashboard", breadcrumb: "Overview", icon: LayoutDashboard },
  { id: "discover", label: "01. Discover", breadcrumb: "Career Discovery", icon: Compass },
  { id: "roadmap", label: "02. Roadmap", breadcrumb: "Execution Roadmap", icon: Map },
  { id: "learn", label: "03. Learn & Upskill", breadcrumb: "Learn & Upskill", icon: BookOpen },
  { id: "projects", label: "04. Build & Showcase", breadcrumb: "Projects & Portfolio", icon: FolderGit2 },
  { id: "opportunities", label: "05. Opportunities", breadcrumb: "Opportunities", icon: Trophy },
  { id: "resume", label: "06. Resume Identity", breadcrumb: "Professional Identity", icon: FileText },
  { id: "internships", label: "07. Internships & Jobs", breadcrumb: "Internships & Prep", icon: Briefcase },
  { id: "agent", label: "08. AI Career Agent", breadcrumb: "AI Career Agent", icon: MessageSquareCode },
];

export const WorkspaceShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    activeModule,
    setActiveModule,
    setShowLanding,
    theme,
    toggleTheme,
    readinessScore,
    adoptCareerTrack,
    resetToDemoProfile,
    setDemoMode,
    apiHealth,
  } = useCareerOS();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule) ?? NAV_ITEMS[0];

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#060B19] dark:text-slate-100">
      {/* Desktop Sidebar (264px Dark Navy) */}
      <aside className="no-print hidden w-[264px] shrink-0 flex-col justify-between border-r border-slate-800 bg-[#080F24] text-slate-200 lg:flex">
        <div>
          {/* Brand Row */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <button
              type="button"
              onClick={() => setShowLanding(true)}
              className="font-display text-lg font-bold tracking-tight text-white hover:text-indigo-300 transition-colors whitespace-nowrap shrink-0"
            >
              CareerOS
            </button>
            <button
              type="button"
              onClick={() => setShowLanding(true)}
              title="Back to Landing Page"
              aria-label="Back to Landing Page"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Home className="h-4 w-4" />
            </button>
          </div>

          {/* Student Summary & Readiness Meter */}
          <div className="border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-3">
              {!avatarFailed ? (
                <img
                  src={state.profile.avatarUrl}
                  alt={state.profile.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-10 w-10 rounded-full object-cover border border-white/15 shrink-0"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                  {state.profile.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{state.profile.name}</p>
                <p className="truncate text-xs text-slate-400">{state.profile.university}</p>
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Career Readiness</span>
                <span className="font-mono font-semibold tabular-nums text-indigo-300">
                  {readinessScore}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                  style={{ width: `${readinessScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* Module Navigation */}
          <nav className="space-y-1 px-3 py-4" aria-label="CareerOS Modules">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectModule(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600/90 to-violet-600/90 text-white"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Workspace Utilities */}
        <div className="border-t border-white/10 p-4 space-y-2.5">
          {!apiHealth.aiConfigured && (
            <button
              type="button"
              onClick={() => setDemoMode(!state.demoMode)}
              className="w-full rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-left text-xs text-indigo-200 hover:bg-indigo-500/25 transition-colors"
            >
              {state.demoMode ? "Demo Mode: On (Click to disable)" : "API Unconfigured · Enable Demo Mode"}
            </button>
          )}

          <button
            type="button"
            onClick={resetToDemoProfile}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Profile
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col justify-between bg-[#080F24] text-slate-200 p-4">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-display text-lg font-bold text-white">CareerOS</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectModule(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                        isActive
                          ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
                          : "text-slate-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={() => {
                resetToDemoProfile();
                setMobileMenuOpen(false);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Profile
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Header */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-[#080F24]/90 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500">CareerOS</span>
              <span className="hidden sm:inline text-slate-400 dark:text-slate-600">/</span>
              <h1 className="truncate font-display font-semibold text-slate-900 dark:text-white">
                {currentNav.breadcrumb}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Synchronized Target Track Switcher */}
            <label className="sr-only" htmlFor="target-track-select">
              Target Career Track
            </label>
            <select
              id="target-track-select"
              value={
                PRESET_CAREER_TRACKS.includes(state.profile.targetRole as (typeof PRESET_CAREER_TRACKS)[number])
                  ? state.profile.targetRole
                  : "custom"
              }
              onChange={(e) => {
                if (e.target.value !== "custom") {
                  adoptCareerTrack(e.target.value);
                }
              }}
              className="max-w-[210px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {PRESET_CAREER_TRACKS.map((track) => (
                <option key={track} value={track}>
                  Track: {track}
                </option>
              ))}
              {!PRESET_CAREER_TRACKS.includes(state.profile.targetRole as (typeof PRESET_CAREER_TRACKS)[number]) && (
                <option value="custom">Track: {state.profile.targetRole}</option>
              )}
            </select>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => handleSelectModule("agent")}
              className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all"
            >
              <MessageSquareCode className="h-3.5 w-3.5" />
              Ask Career Agent
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};
