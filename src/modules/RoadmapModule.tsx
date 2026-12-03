import React, { useState } from "react";
import { CheckCircle2, Circle, Loader2, Map, Plus, Sparkles } from "lucide-react";
import { useCareerOS } from "../context/CareerOSContext";
import { AiFeedbackBanner } from "../components/AiFeedbackBanner";
import { generateRoadmap } from "../services/aiClient";

export const RoadmapModule: React.FC = () => {
  const {
    state,
    roadmapCompletion,
    toggleRoadmapTask,
    addRoadmapTask,
    setRoadmap,
  } = useCareerOS();

  const [weeks, setWeeks] = useState(6);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usedDemo, setUsedDemo] = useState(false);
  const [newTasks, setNewTasks] = useState<Record<string, string>>({});

  const handleRegenerate = async () => {
    setError(null);
    setLoading(true);
    try {
      const { milestones, fromDemo } = await generateRoadmap(
        {
          targetRole: state.profile.targetRole,
          currentSkills: state.skills.map((s) => `${s.name} (${s.proficiency}%)`),
          education: `${state.profile.major} at ${state.profile.university}`,
          weeks,
        },
        state.demoMode
      );
      setRoadmap(milestones);
      setUsedDemo(fromDemo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate personalized roadmap.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = (milestoneId: string) => {
    const text = (newTasks[milestoneId] || "").trim();
    if (!text) return;
    addRoadmapTask(milestoneId, text);
    setNewTasks((prev) => ({ ...prev, [milestoneId]: "" }));
  };

  const totalTasks = state.roadmap.reduce((acc, m) => acc + m.tasks.length, 0);
  const doneTasks = state.roadmap.reduce((acc, m) => acc + m.tasks.filter((t) => t.completed).length, 0);

  return (
    <div className="space-y-6">
      <AiFeedbackBanner
        error={error}
        onDismiss={() => setError(null)}
        onRetry={handleRegenerate}
        isDemoOutput={usedDemo}
      />

      {/* Roadmap Summary Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              <Map className="h-4 w-4" />
              <span>02. Personalized Execution Roadmap</span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
              {state.profile.targetRole} Mastery Plan
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {doneTasks} of {totalTasks} milestone tasks completed ({roadmapCompletion}% overall). Checking off tasks updates your live Career Readiness Score.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={weeks}
              onChange={(e) => setWeeks(Number(e.target.value))}
              aria-label="Roadmap duration in weeks"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value={4}>4-Week Sprint</option>
              <option value={6}>6-Week Standard</option>
              <option value={8}>8-Week Deep Track</option>
            </select>

            <button
              type="button"
              onClick={handleRegenerate}
              disabled={loading}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 transition-all"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Regenerate with Gemini AI
            </button>
          </div>
        </div>

        <div className="mt-5">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
              style={{ width: `${roadmapCompletion}%` }}
            />
          </div>
        </div>
      </section>

      {/* Weekly Milestones */}
      <div className="space-y-4">
        {state.roadmap.map((milestone) => {
          const mDone = milestone.tasks.filter((t) => t.completed).length;
          const mTotal = milestone.tasks.length;
          const mPct = mTotal ? Math.round((mDone / mTotal) * 100) : 0;

          return (
            <article
              key={milestone.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                      Week {milestone.week}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{milestone.focusArea}</span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {milestone.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">Deliverable:</strong> {milestone.deliverable}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                    {mPct}%
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {mDone}/{mTotal} complete
                  </p>
                </div>
              </div>

              {/* Milestone Progress Bar */}
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    mPct === 100 ? "bg-emerald-500" : "bg-indigo-600"
                  }`}
                  style={{ width: `${mPct}%` }}
                />
              </div>

              {/* Task Checklist */}
              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {milestone.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => toggleRoadmapTask(milestone.id, task.id)}
                    className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-white/5 px-2 rounded transition-colors"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span
                      className={`text-sm ${
                        task.completed
                          ? "line-through text-slate-400 dark:text-slate-500"
                          : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {task.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Add Custom Task */}
              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newTasks[milestone.id] || ""}
                  onChange={(e) => setNewTasks((prev) => ({ ...prev, [milestone.id]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTask(milestone.id);
                    }
                  }}
                  placeholder={`Add a custom Week ${milestone.week} task...`}
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => handleAddTask(milestone.id)}
                  className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Task
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
