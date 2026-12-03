import React, { useState } from "react";
import { Download, FileText, Loader2, Printer, Sparkles } from "lucide-react";
import { useCareerOS } from "../context/CareerOSContext";
import { AiFeedbackBanner } from "../components/AiFeedbackBanner";
import { enhanceResumeWithAi } from "../services/aiClient";

export const ResumeModule: React.FC = () => {
  const { state, updateResume } = useCareerOS();

  const [experienceNotes, setExperienceNotes] = useState(
    "Undergraduate ML Research Assistant at Berkeley SkyDeck AI Lab, Software Engineering Fellow, Hackathons"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usedDemo, setUsedDemo] = useState(false);

  const portfolioProjects = state.projects.filter((p) => p.status === "Completed" || p.status === "In Progress");

  const handleGenerateResume = async () => {
    setError(null);
    setLoading(true);
    try {
      const { resumeContent, fromDemo } = await enhanceResumeWithAi(
        {
          targetRole: state.profile.targetRole,
          name: state.resume.fullName,
          education: `${state.resume.educationDegree} at ${state.resume.educationSchool} (${state.resume.educationGrad})`,
          skills: state.skills.map((s) => s.name),
          projects: portfolioProjects.map((p) => ({
            title: p.title,
            impactStatement: p.impactStatement,
            technologies: p.technologies,
          })),
          experienceNotes,
        },
        state.demoMode
      );

      updateResume({
        headline: resumeContent.headline,
        professionalSummary: resumeContent.professionalSummary,
        atsKeywords: resumeContent.atsKeywords,
      });
      setUsedDemo(fromDemo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate AI resume content.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadText = () => {
    const r = state.resume;
    const lines = [
      r.fullName.toUpperCase(),
      `${r.headline}`,
      `${r.location} | ${r.email} | ${r.phone} | ${r.linkedin} | ${r.github}`,
      "",
      "PROFESSIONAL SUMMARY",
      r.professionalSummary,
      "",
      "EDUCATION",
      `${r.educationSchool} — ${r.educationDegree} (${r.educationGrad}) | GPA: ${r.educationGpa}`,
      "",
      "TECHNICAL SKILLS",
      state.skills.map((s) => s.name).join(" · "),
      "",
      "EXPERIENCE",
      ...r.experiences.flatMap((exp) => [
        `${exp.role} | ${exp.organization} (${exp.duration})`,
        ...exp.bullets.map((b) => `  - ${b}`),
        "",
      ]),
      "PORTFOLIO PROJECTS",
      ...portfolioProjects.flatMap((p) => [
        `${p.title} (${p.technologies.join(", ")})`,
        `  - ${p.impactStatement}`,
        "",
      ]),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${r.fullName.replace(/\s+/g, "_")}_${state.profile.targetRole.replace(/[\s/]+/g, "_")}_Resume.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="no-print space-y-6">
        <AiFeedbackBanner
          error={error}
          onDismiss={() => setError(null)}
          onRetry={handleGenerateResume}
          isDemoOutput={usedDemo}
        />

        {/* Header */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                <FileText className="h-4 w-4" />
                <span>06. Professional Identity</span>
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                AI Resume Builder & Live ATS Studio
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Tailored to <strong className="text-slate-900 dark:text-white">{state.profile.targetRole}</strong> using your active skills and portfolio projects. Edit any field inline and export anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleGenerateResume}
                disabled={loading}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 transition-all"
              >
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Tailor Summary with Gemini AI
              </button>
              <button
                type="button"
                onClick={handleDownloadText}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                Download TXT
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Two-Column Editor + Live Resume Sheet */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editor Panel */}
        <section className="no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-5">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Edit Resume Fields
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Full Name</label>
              <input
                type="text"
                value={state.resume.fullName}
                onChange={(e) => updateResume({ fullName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Location</label>
              <input
                type="text"
                value={state.resume.location}
                onChange={(e) => updateResume({ location: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Email</label>
              <input
                type="email"
                value={state.resume.email}
                onChange={(e) => updateResume({ email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">GitHub</label>
              <input
                type="text"
                value={state.resume.github}
                onChange={(e) => updateResume({ github: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Resume Headline</label>
            <input
              type="text"
              value={state.resume.headline}
              onChange={(e) => updateResume({ headline: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Professional Summary
            </label>
            <textarea
              rows={4}
              value={state.resume.professionalSummary}
              onChange={(e) => updateResume({ professionalSummary: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Experience Context for AI Tailoring
            </label>
            <textarea
              rows={2}
              value={experienceNotes}
              onChange={(e) => setExperienceNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Target ATS Keywords ({state.profile.targetRole})
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {state.resume.atsKeywords.join(" · ")}
            </p>
          </div>
        </section>

        {/* Live Crisp White Resume Document Preview */}
        <section className="print-only-resume rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 shadow-xs lg:col-span-7">
          <header className="border-b border-slate-200 pb-4">
            <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              {state.resume.fullName}
            </h3>
            <p className="mt-0.5 text-sm font-medium text-indigo-700">{state.resume.headline}</p>
            <p className="mt-2 text-xs text-slate-600">
              {state.resume.location} · {state.resume.email} · {state.resume.phone} · {state.resume.linkedin} · {state.resume.github}
            </p>
          </header>

          <div className="mt-5 space-y-5 text-sm">
            <div>
              <h4 className="font-display text-xs font-bold tracking-wider text-slate-500">SUMMARY</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-800">
                {state.resume.professionalSummary}
              </p>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold tracking-wider text-slate-500">EDUCATION</h4>
              <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900">
                  {state.resume.educationSchool} — {state.resume.educationDegree}
                </span>
                <span className="font-mono text-slate-600">
                  {state.resume.educationGrad} · GPA {state.resume.educationGpa}
                </span>
              </div>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold tracking-wider text-slate-500">TECHNICAL SKILLS</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-800">
                {state.skills.map((s) => s.name).join(" · ")}
              </p>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold tracking-wider text-slate-500">EXPERIENCE</h4>
              <div className="mt-2 space-y-3">
                {state.resume.experiences.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">
                        {exp.role} · {exp.organization}
                      </span>
                      <span className="font-mono text-slate-500">{exp.duration}</span>
                    </div>
                    <ul className="mt-1 space-y-1 pl-4 text-xs text-slate-700 list-disc">
                      {exp.bullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold tracking-wider text-slate-500">PORTFOLIO PROJECTS</h4>
              <div className="mt-2 space-y-3">
                {portfolioProjects.map((proj) => (
                  <div key={proj.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">{proj.title}</span>
                      <span className="text-slate-500">{proj.technologies.join(", ")}</span>
                    </div>
                    <ul className="mt-1 space-y-1 pl-4 text-xs text-slate-700 list-disc">
                      <li>{proj.impactStatement}</li>
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
