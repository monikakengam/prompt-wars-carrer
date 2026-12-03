import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Edit3,
  Loader2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCareerOS } from "../context/CareerOSContext";
import { AiFeedbackBanner } from "../components/AiFeedbackBanner";
import { analyzeSkillGap, generateWeeklyInsights } from "../services/aiClient";
import { ModuleId } from "../types/careeros";

export const SmartDashboard: React.FC = () => {
  const {
    state,
    readinessScore,
    roadmapCompletion,
    skillsProgress,
    completedProjectsCount,
    setActiveModule,
    toggleRoadmapTask,
    updateProfile,
    setSkillGapAnalysis,
    setWeeklyInsights,
    getStudentSnapshot,
  } = useCareerOS();

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(state.profile);
  const [gapLoading, setGapLoading] = useState(false);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [usedDemo, setUsedDemo] = useState(false);

  const skillChartData = useMemo(
    () =>
      state.skills.slice(0, 6).map((s) => ({
        name: s.name.length > 14 ? `${s.name.slice(0, 12)}…` : s.name,
        fullName: s.name,
        current: s.proficiency,
        target: s.targetLevel,
      })),
    [state.skills]
  );

  const radarData = useMemo(
    () => [
      { axis: "Skills", value: skillsProgress },
      { axis: "Roadmap", value: roadmapCompletion },
      { axis: "Projects", value: Math.min(100, completedProjectsCount * 40 + 20) },
      {
        axis: "Learning",
        value: state.resources.length
          ? Math.round(state.resources.reduce((a, r) => a + r.progress, 0) / state.resources.length)
          : 0,
      },
      { axis: "Resume", value: state.resume.professionalSummary.length > 40 ? 88 : 45 },
    ],
    [skillsProgress, roadmapCompletion, completedProjectsCount, state.resources, state.resume.professionalSummary]
  );

  const dailyTasks = useMemo(() => {
    const list: Array<{ milestoneId: string; taskId: string; week: number; label: string; completed: boolean }> = [];
    for (const m of state.roadmap) {
      for (const t of m.tasks) {
        if (!t.completed && list.length < 4) {
          list.push({ milestoneId: m.id, taskId: t.id, week: m.week, label: t.label, completed: t.completed });
        }
      }
    }
    if (list.length < 4) {
      for (const m of state.roadmap) {
        for (const t of m.tasks) {
          if (t.completed && list.length < 4) {
            list.push({ milestoneId: m.id, taskId: t.id, week: m.week, label: t.label, completed: t.completed });
          }
        }
      }
    }
    return list;
  }, [state.roadmap]);

  const upcomingOpportunities = useMemo(() => {
    return [...state.opportunities]
      .sort((a, b) => a.deadline.localeCompare(b.deadline))
      .slice(0, 3);
  }, [state.opportunities]);

  const recommendedInternships = useMemo(() => {
    const acquiredNames = new Set(state.skills.filter((s) => s.proficiency >= 55).map((s) => s.name.toLowerCase()));
    return state.internships
      .map((job) => {
        const matched = job.requiredSkills.filter((req) =>
          Array.from(acquiredNames).some((owned) => owned.includes(req.toLowerCase()) || req.toLowerCase().includes(owned))
        );
        const matchPct = Math.round((matched.length / Math.max(1, job.requiredSkills.length)) * 100);
        return { ...job, matchPct };
      })
      .sort((a, b) => b.matchPct - a.matchPct)
      .slice(0, 3);
  }, [state.internships, state.skills]);

  const handleRunSkillGap = async () => {
    setAiError(null);
    setGapLoading(true);
    try {
      const { analysis, fromDemo } = await analyzeSkillGap(
        {
          targetRole: state.profile.targetRole,
          skills: state.skills,
          completedProjects: completedProjectsCount,
          roadmapPercent: roadmapCompletion,
        },
        state.demoMode
      );
      setSkillGapAnalysis(analysis);
      setUsedDemo(fromDemo);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Failed to run skill gap analyzer.");
    } finally {
      setGapLoading(false);
    }
  };

  const handleRefreshInsights = async () => {
    setAiError(null);
    setInsightsLoading(true);
    try {
      const { insights, fromDemo } = await generateWeeklyInsights(getStudentSnapshot(), state.demoMode);
      setWeeklyInsights(insights);
      setUsedDemo(fromDemo);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Failed to refresh weekly summary.");
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(profileDraft);
    setEditingProfile(false);
  };

  const nextAction = state.weeklyInsights?.nextBestAction || state.skillGapAnalysis?.nextBestAction;

  return (
    <div className="space-y-6">
      <AiFeedbackBanner
        error={aiError}
        onDismiss={() => setAiError(null)}
        onRetry={handleRunSkillGap}
        isDemoOutput={usedDemo}
      />

      {/* Welcome & Student Profile Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
              {state.profile.university} · {state.profile.major} · Class of {state.profile.graduationYear}
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Welcome back, {state.profile.name.split(" ")[0]}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <strong className="font-semibold text-slate-900 dark:text-white">Career Goal:</strong>{" "}
              {state.profile.careerGoalStatement}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setProfileDraft(state.profile);
                setEditingProfile(!editingProfile);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <Edit3 className="h-3.5 w-3.5" />
              {editingProfile ? "Close Editor" : "Edit Student Profile"}
            </button>
            <button
              type="button"
              onClick={() => setActiveModule("agent")}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Open AI Career Agent
            </button>
          </div>
        </div>

        {/* Inline Profile Editor */}
        {editingProfile && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 grid gap-4 border-t border-slate-200 pt-6 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Full Name</label>
              <input
                type="text"
                required
                value={profileDraft.name}
                onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">University</label>
              <input
                type="text"
                required
                value={profileDraft.university}
                onChange={(e) => setProfileDraft({ ...profileDraft, university: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Major & Degree</label>
              <input
                type="text"
                required
                value={profileDraft.major}
                onChange={(e) => setProfileDraft({ ...profileDraft, major: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Graduation Date</label>
              <input
                type="text"
                value={profileDraft.graduationYear}
                onChange={(e) => setProfileDraft({ ...profileDraft, graduationYear: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Career Goal Statement</label>
              <input
                type="text"
                value={profileDraft.careerGoalStatement}
                onChange={(e) => setProfileDraft({ ...profileDraft, careerGoalStatement: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}

        {/* 4 Core KPI Summary Strip */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 dark:border-slate-800 lg:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">AI Career Readiness</p>
            <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
              {readinessScore}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Target: {state.profile.targetRole}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Skills Progress</p>
            <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {skillsProgress}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {state.skills.filter((s) => s.proficiency >= 60).length} of {state.skills.length} target skills ready
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Roadmap Completion</p>
            <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {roadmapCompletion}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {state.roadmap.length} weekly milestones
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Projects Completed</p>
            <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {completedProjectsCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {state.projects.filter((p) => p.status === "In Progress").length} active build(s)
            </p>
          </div>
        </div>
      </section>

      {/* AI Next Best Action + Weekly Progress Summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-2xl border border-indigo-500/30 bg-[#0B132B] p-6 text-white lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold tracking-wide text-indigo-300">
                AI Next Best Action
              </span>
              <span className="font-mono text-xs text-slate-300">{nextAction?.estimatedTime ?? "30 mins"}</span>
            </div>
            <h3 className="mt-3 font-display text-xl font-bold text-white">
              {nextAction?.title ?? "Complete Next Roadmap Milestone"}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {nextAction?.rationale ??
                "Advancing your highest-leverage roadmap task and portfolio build creates the fastest readiness gain."}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveModule((nextAction?.module as ModuleId) || "roadmap")}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all"
            >
              Take Action Now
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                Weekly Career Progress Summary
              </p>
              <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                {state.weeklyInsights?.headline ?? "Weekly Momentum Snapshot"}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleRefreshInsights}
              disabled={insightsLoading}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              {insightsLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <TrendingUp className="h-3.5 w-3.5" />}
              Refresh AI Summary
            </button>
          </div>

          <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {(state.weeklyInsights?.wins ?? []).map((win, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{win}</span>
              </li>
            ))}
          </ul>

          {state.weeklyInsights?.focusNextWeek && (
            <p className="mt-4 border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <strong className="text-slate-900 dark:text-slate-200">Next Week Focus:</strong>{" "}
              {state.weeklyInsights.focusNextWeek}
            </p>
          )}
        </section>
      </div>

      {/* Charts Row: Skills Progress BarChart & Readiness Balance Radar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Current vs. Target Skill Proficiency
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Synchronized with your {state.profile.targetRole} track
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule("learn")}
              className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400 whitespace-nowrap"
            >
              Update Skills
            </button>
          </div>

          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillChartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B132B",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#fff",
                  }}
                />
                <Bar dataKey="current" name="Current %" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" name="Target %" fill="#334155" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Readiness Dimension Balance
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Composite score across 5 career pillars
            </p>
          </div>

          <div className="mt-4 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(148,163,184,0.25)" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 12, fill: "#94a3b8" }} />
                <Radar
                  name="Readiness"
                  dataKey="value"
                  stroke="#7c3aed"
                  fill="#6366f1"
                  fillOpacity={0.35}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* AI Skill Gap Analyzer */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              AI Skill Gap Analyzer
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
              Priority Gaps for {state.profile.targetRole}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleRunSkillGap}
            disabled={gapLoading}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors"
          >
            {gapLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Run AI Skill Gap Diagnostic
          </button>
        </div>

        {state.skillGapAnalysis ? (
          <div className="mt-5 space-y-5">
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {state.skillGapAnalysis.summary}
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {state.skillGapAnalysis.missingSkills.map((gap, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        gap.priority.toLowerCase() === "high"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-indigo-600 dark:text-indigo-300"
                      }`}
                    >
                      {gap.priority} Priority
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      ~{gap.estimatedHours} hrs
                    </span>
                  </div>
                  <h4 className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                    {gap.skill}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {gap.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Click &ldquo;Run AI Skill Gap Diagnostic&rdquo; to evaluate your current skill levels against {state.profile.targetRole} benchmarks.
          </div>
        )}
      </section>

      {/* Bottom Row: Daily Tasks, Upcoming Opportunities, Recommended Internships */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Daily Tasks */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Daily Tasks</h3>
            <button
              type="button"
              onClick={() => setActiveModule("roadmap")}
              className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Full Roadmap
            </button>
          </div>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {dailyTasks.map((task) => (
              <button
                key={task.taskId}
                type="button"
                onClick={() => toggleRoadmapTask(task.milestoneId, task.taskId)}
                className="flex w-full items-start gap-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-white/5 px-1 rounded transition-colors"
              >
                {task.completed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                )}
                <div className="min-w-0">
                  <p
                    className={`text-xs font-medium leading-snug ${
                      task.completed
                        ? "line-through text-slate-400 dark:text-slate-500"
                        : "text-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {task.label}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-400">Week {task.week}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Upcoming Sample Opportunities */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Upcoming Opportunities
            </h3>
            <button
              type="button"
              onClick={() => setActiveModule("opportunities")}
              className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Browse All
            </button>
          </div>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {upcomingOpportunities.map((opp) => (
              <div key={opp.id} className="py-3">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{opp.title}</p>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{opp.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{opp.format}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">Due {opp.deadline}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recommended Sample Internships */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Recommended Internships
            </h3>
            <button
              type="button"
              onClick={() => setActiveModule("internships")}
              className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Match & Prep
            </button>
          </div>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {recommendedInternships.map((job) => (
              <div key={job.id} className="py-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{job.title}</p>
                  <span className="font-mono text-xs font-semibold tabular-nums text-indigo-600 dark:text-indigo-400 shrink-0">
                    {job.matchPct}% match
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{job.company}</span>
                  <span aria-hidden="true">·</span>
                  <span>{job.status}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
