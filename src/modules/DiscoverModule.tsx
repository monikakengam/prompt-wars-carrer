import React, { useState } from "react";
import { ArrowRight, Check, Compass, Loader2, Sparkles } from "lucide-react";
import { useCareerOS } from "../context/CareerOSContext";
import { AiFeedbackBanner } from "../components/AiFeedbackBanner";
import { discoverCareers } from "../services/aiClient";
import { DiscoveryAnswers } from "../types/careeros";

export const DiscoverModule: React.FC = () => {
  const {
    state,
    updateDiscoveryAnswers,
    setRecommendations,
    adoptCareerTrack,
    setActiveModule,
  } = useCareerOS();

  const [form, setForm] = useState<DiscoveryAnswers>(state.discoveryAnswers);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usedDemo, setUsedDemo] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    updateDiscoveryAnswers(form);
    setLoading(true);
    try {
      const { recommendations, fromDemo } = await discoverCareers(form, state.demoMode);
      setRecommendations(recommendations);
      setUsedDemo(fromDemo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate career recommendations.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdopt = (title: string, coreSkills: string[]) => {
    adoptCareerTrack(title, coreSkills);
    setActiveModule("roadmap");
  };

  return (
    <div className="space-y-6">
      <AiFeedbackBanner
        error={error}
        onDismiss={() => setError(null)}
        onRetry={() => {
          void handleSubmit({ preventDefault: () => {} } as React.FormEvent);
        }}
        isDemoOutput={usedDemo}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Assessment Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
            <Compass className="h-4 w-4" />
            <span>01. Career Discovery Assessment</span>
          </div>
          <h2 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
            Discover Your Best-Fit Career Path
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            Share your academic background, technical strengths, and work preferences. Gemini AI ranks compatible career paths and syncs your chosen track across CareerOS.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="disc-education" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Education & Major
              </label>
              <input
                id="disc-education"
                type="text"
                required
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
                placeholder="e.g., Junior, B.S. Computer Science"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="disc-skills" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Current Skills & Tools
              </label>
              <textarea
                id="disc-skills"
                rows={2}
                required
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="e.g., Python, TypeScript, SQL, PyTorch, Figma"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="disc-interests" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Topics & Problems You Enjoy
              </label>
              <textarea
                id="disc-interests"
                rows={2}
                required
                value={form.interests}
                onChange={(e) => setForm({ ...form, interests: e.target.value })}
                placeholder="e.g., Building AI agents, data visualization, scalable APIs"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="disc-style" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Preferred Work Style
              </label>
              <input
                id="disc-style"
                type="text"
                value={form.workStyle}
                onChange={(e) => setForm({ ...form, workStyle: e.target.value })}
                placeholder="e.g., Fast-paced startup teams, deep research, client-facing"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="disc-goals" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Career Goals (6–18 Months)
              </label>
              <textarea
                id="disc-goals"
                rows={2}
                value={form.goals}
                onChange={(e) => setForm({ ...form, goals: e.target.value })}
                placeholder="e.g., Land a summer engineering internship and ship 2 portfolio apps"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Compatibility with Gemini AI...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate AI Career Recommendations
                </>
              )}
            </button>
          </form>
        </section>

        {/* Recommendations List */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Recommended Career Paths
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select any career path below to synchronize your Roadmap, Skills, Projects, Resume, and Internships.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Active Track: {state.profile.targetRole}
            </span>
          </div>

          {state.recommendations.map((rec) => {
            const isAdopted = state.profile.targetRole === rec.title;
            return (
              <article
                key={rec.id}
                className={`rounded-2xl border p-6 transition-colors ${
                  isAdopted
                    ? "border-indigo-500 bg-indigo-50/40 dark:border-indigo-500/70 dark:bg-indigo-950/25"
                    : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B132B]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                        {rec.matchScore}% Compatibility
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{rec.salaryRange}</span>
                    </div>
                    <h4 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                      {rec.title}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAdopt(rec.title, rec.coreSkills)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
                      isAdopted
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-900 text-white hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                    }`}
                  >
                    {isAdopted ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Active Career Track
                      </>
                    ) : (
                      <>
                        Adopt Career Path
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{rec.summary}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-800 dark:text-slate-200">Why it fits:</strong> {rec.whyItFits}
                </p>

                <div className="mt-4 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Core Skills: {rec.coreSkills.join(" · ")}
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {rec.firstSteps.map((step, i) => (
                      <li key={i}>• {step}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
};
