import React, { useMemo, useState } from "react";
import { Briefcase, ChevronDown, ChevronUp, Loader2, Sparkles } from "lucide-react";
import { useCareerOS } from "../context/CareerOSContext";
import { AiFeedbackBanner } from "../components/AiFeedbackBanner";
import { generateInterviewPrep } from "../services/aiClient";
import { ApplicationStatus, InternshipItem, InterviewQuestion } from "../types/careeros";

const STATUS_OPTIONS: ApplicationStatus[] = ["Not Applied", "Saved", "Applied", "Interviewing", "Offer"];

export const InternshipsModule: React.FC = () => {
  const { state, updateInternshipStatus } = useCareerOS();

  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedRoleForPrep, setSelectedRoleForPrep] = useState<InternshipItem | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [loadingPrep, setLoadingPrep] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usedDemo, setUsedDemo] = useState(false);
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);

  const enrichedInternships = useMemo(() => {
    const acquired = state.skills.filter((s) => s.proficiency >= 55).map((s) => s.name.toLowerCase());
    return state.internships
      .map((job) => {
        const matchedSkills: string[] = [];
        const missingSkills: string[] = [];
        for (const req of job.requiredSkills) {
          const isMatched = acquired.some(
            (owned) => owned.includes(req.toLowerCase()) || req.toLowerCase().includes(owned)
          );
          if (isMatched) matchedSkills.push(req);
          else missingSkills.push(req);
        }
        const matchPct = Math.round((matchedSkills.length / Math.max(1, job.requiredSkills.length)) * 100);
        const isTrackRelevant = job.relevantRoles.includes(state.profile.targetRole);
        return { ...job, matchedSkills, missingSkills, matchPct, isTrackRelevant };
      })
      .filter((job) => statusFilter === "All" || job.status === statusFilter)
      .sort((a, b) => {
        if (b.isTrackRelevant !== a.isTrackRelevant) return Number(b.isTrackRelevant) - Number(a.isTrackRelevant);
        return b.matchPct - a.matchPct;
      });
  }, [state.internships, state.skills, state.profile.targetRole, statusFilter]);

  const handleOpenPrep = async (job: InternshipItem) => {
    setSelectedRoleForPrep(job);
    setError(null);
    setLoadingPrep(true);
    setQuestions([]);
    try {
      const { questions: generated, fromDemo } = await generateInterviewPrep(
        {
          roleTitle: job.title,
          company: job.company,
          requiredSkills: job.requiredSkills,
          studentSkills: state.skills.map((s) => `${s.name} (${s.proficiency}%)`),
        },
        state.demoMode
      );
      setQuestions(generated);
      setExpandedQuestionId(generated[0]?.id ?? null);
      setUsedDemo(fromDemo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate interview questions.");
    } finally {
      setLoadingPrep(false);
    }
  };

  return (
    <div className="space-y-6">
      <AiFeedbackBanner
        error={error}
        onDismiss={() => setError(null)}
        onRetry={() => {
          if (selectedRoleForPrep) void handleOpenPrep(selectedRoleForPrep);
        }}
        isDemoOutput={usedDemo}
      />

      {/* Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              <Briefcase className="h-4 w-4" />
              <span>07. Internships & Jobs · Sample Listings</span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
              Role Matching, Pipeline Tracker & AI Interview Prep
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Skill match percentages compute directly from your acquired competencies in Learn & Upskill. All listings below are clearly labelled sample roles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {["All", ...STATUS_OPTIONS].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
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
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Internships List */}
        <section className="space-y-4 lg:col-span-7">
          {enrichedInternships.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{job.company}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{job.compensation}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {job.title}
                  </h3>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`font-mono text-lg font-bold tabular-nums ${
                      job.matchPct >= 75
                        ? "text-emerald-600 dark:text-emerald-400"
                        : job.matchPct >= 50
                        ? "text-indigo-600 dark:text-indigo-300"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {job.matchPct}% Match
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {job.matchedSkills.length}/{job.requiredSkills.length} skills met
                  </p>
                </div>
              </div>

              <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Eligibility:</strong> {job.eligibility}
              </p>

              <div className="mt-3 space-y-1 text-xs">
                {job.matchedSkills.length > 0 && (
                  <p className="text-emerald-700 dark:text-emerald-300">
                    <strong>Matched:</strong> {job.matchedSkills.join(" · ")}
                  </p>
                )}
                {job.missingSkills.length > 0 && (
                  <p className="text-amber-700 dark:text-amber-300">
                    <strong>Missing:</strong> {job.missingSkills.join(" · ")}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <label htmlFor={`status-${job.id}`} className="text-xs text-slate-500 dark:text-slate-400">
                    Status:
                  </label>
                  <select
                    id={`status-${job.id}`}
                    value={job.status}
                    onChange={(e) => updateInternshipStatus(job.id, e.target.value as ApplicationStatus)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenPrep(job)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Generate Interview Prep
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* Interview Prep Panel */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-5">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            AI Interview Preparation Studio
          </h3>
          {selectedRoleForPrep ? (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tailored for {selectedRoleForPrep.title} at {selectedRoleForPrep.company}
            </p>
          ) : (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Select &ldquo;Generate Interview Prep&rdquo; on any role to practice technical and behavioral questions with Gemini AI.
            </p>
          )}

          {loadingPrep && (
            <div className="mt-10 flex flex-col items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
              <span>Generating role-specific technical & behavioral questions...</span>
            </div>
          )}

          {!loadingPrep && questions.length === 0 && !selectedRoleForPrep && (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Pick a sample role on the left to start an AI-coached interview prep session.
            </div>
          )}

          {!loadingPrep && questions.length > 0 && (
            <div className="mt-5 space-y-3">
              {questions.map((q, idx) => {
                const isOpen = expandedQuestionId === q.id;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedQuestionId(isOpen ? null : q.id)}
                      className="flex w-full items-start justify-between gap-3 p-4 text-left"
                    >
                      <div>
                        <span className="font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                          0{idx + 1}. {q.category}
                        </span>
                        <p className="mt-1 text-xs font-semibold leading-snug text-slate-900 dark:text-white">
                          {q.question}
                        </p>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                      ) : (
                        <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="border-t border-slate-200 px-4 py-3 text-xs space-y-2 dark:border-slate-800">
                        <p className="text-slate-600 dark:text-slate-300">
                          <strong className="text-slate-900 dark:text-white">Why interviewers ask this:</strong>{" "}
                          {q.whyAsked}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">
                          <strong className="text-slate-900 dark:text-white">Answer Framework:</strong>{" "}
                          {q.answerFramework}
                        </p>
                        <div>
                          <strong className="text-slate-900 dark:text-white">Key Points to Hit:</strong>
                          <ul className="mt-1 list-disc pl-4 text-slate-600 dark:text-slate-400">
                            {q.keyPoints.map((kp, i) => (
                              <li key={i}>{kp}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
