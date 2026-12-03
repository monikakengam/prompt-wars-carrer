import React, { useState } from "react";
import { CheckCircle2, FolderGit2, Loader2, Plus, Sparkles } from "lucide-react";
import { useCareerOS } from "../context/CareerOSContext";
import { AiFeedbackBanner } from "../components/AiFeedbackBanner";
import { generateProjectIdeas } from "../services/aiClient";
import { ProjectItem } from "../types/careeros";

export const ProjectsModule: React.FC = () => {
  const { state, addProject, updateProjectStatus } = useCareerOS();

  const [difficulty, setDifficulty] = useState("Intermediate");
  const [focusTopic, setFocusTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usedDemo, setUsedDemo] = useState(false);
  const [generatedIdeas, setGeneratedIdeas] = useState<ProjectItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<"All" | ProjectItem["status"]>("All");

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { projects, fromDemo } = await generateProjectIdeas(
        {
          targetRole: state.profile.targetRole,
          difficulty,
          focusTopic,
          currentSkills: state.skills.map((s) => s.name),
        },
        state.demoMode
      );
      setGeneratedIdeas(projects);
      setUsedDemo(fromDemo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate project ideas.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToPortfolio = (proj: ProjectItem, initialStatus: ProjectItem["status"]) => {
    addProject({ ...proj, status: initialStatus });
    setGeneratedIdeas((prev) => prev.filter((p) => p.id !== proj.id));
  };

  const filteredPortfolio = state.projects.filter(
    (p) => statusFilter === "All" || p.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <AiFeedbackBanner
        error={error}
        onDismiss={() => setError(null)}
        onRetry={() => {
          void handleGenerate({ preventDefault: () => {} } as React.FormEvent);
        }}
        isDemoOutput={usedDemo}
      />

      {/* AI Project Generator */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
          <FolderGit2 className="h-4 w-4" />
          <span>04. Build & Showcase</span>
        </div>
        <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
          AI Project Architect & Portfolio Showcase
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Generate tailored {state.profile.targetRole} build ideas with Gemini AI. Completed projects automatically flow into your Professional Identity resume and Readiness Score.
        </p>

        <form onSubmit={handleGenerate} className="mt-5 grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label htmlFor="proj-diff" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Difficulty
            </label>
            <select
              id="proj-diff"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="sm:col-span-6">
            <label htmlFor="proj-topic" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Focus Topic (Optional)
            </label>
            <input
              id="proj-topic"
              type="text"
              value={focusTopic}
              onChange={(e) => setFocusTopic(e.target.value)}
              placeholder="e.g., Evaluation pipelines, distributed caching, multimodal search"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-end sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 transition-all"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate Ideas
            </button>
          </div>
        </form>

        {/* Newly Generated AI Ideas */}
        {generatedIdeas.length > 0 && (
          <div className="mt-6 space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
            <h3 className="font-display text-sm font-bold text-indigo-600 dark:text-indigo-300">
              Fresh AI Project Ideas
            </h3>
            <div className="grid gap-4 lg:grid-cols-3">
              {generatedIdeas.map((idea) => (
                <article
                  key={idea.id}
                  className="flex flex-col justify-between rounded-xl border border-indigo-500/40 bg-indigo-50/40 p-5 dark:bg-indigo-950/20"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-indigo-600 dark:text-indigo-300">{idea.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{idea.estimatedTime}</span>
                    </div>
                    <h4 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                      {idea.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {idea.description}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Stack: {idea.technologies.join(" · ")}
                    </p>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddToPortfolio(idea, "In Progress")}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Start Building
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddToPortfolio(idea, "Completed")}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      Add Completed
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Portfolio Showcase */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Your Portfolio & Build Pipeline
          </h3>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {(["All", "Completed", "In Progress", "Idea"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  statusFilter === tab
                    ? "bg-white text-slate-900 shadow-xs dark:bg-indigo-600 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {filteredPortfolio.map((proj) => (
            <article
              key={proj.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{proj.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{proj.estimatedTime}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold ${
                        proj.status === "Completed"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : proj.status === "In Progress"
                          ? "text-indigo-600 dark:text-indigo-300"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {proj.status}
                    </span>
                  </div>

                  <select
                    value={proj.status}
                    aria-label={`Status for ${proj.title}`}
                    onChange={(e) => updateProjectStatus(proj.id, e.target.value as ProjectItem["status"])}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="Idea">Idea</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <h4 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {proj.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {proj.description}
                </p>

                <div className="mt-4 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Key Deliverables</p>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {proj.deliverables.map((d, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800 space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <strong className="text-slate-800 dark:text-slate-200">Technologies:</strong>{" "}
                  {proj.technologies.join(" · ")}
                </p>
                <p className="text-xs italic text-slate-600 dark:text-slate-300">
                  Resume Bullet: &ldquo;{proj.impactStatement}&rdquo;
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
