import React, { useMemo, useState } from "react";
import { BookOpen, CheckCircle2, ExternalLink, Plus } from "lucide-react";
import { useCareerOS } from "../context/CareerOSContext";
import { SkillItem } from "../types/careeros";

export const LearnModule: React.FC = () => {
  const { state, updateSkillProficiency, addSkill, updateResourceProgress } = useCareerOS();

  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillCategory, setNewSkillCategory] = useState<SkillItem["category"]>("Language");

  const sortedResources = useMemo(() => {
    return state.resources
      .filter((r) => typeFilter === "All" || r.type === typeFilter)
      .sort((a, b) => {
        const aMatch = a.relevantRoles.includes(state.profile.targetRole) ? 1 : 0;
        const bMatch = b.relevantRoles.includes(state.profile.targetRole) ? 1 : 0;
        return bMatch - aMatch;
      });
  }, [state.resources, typeFilter, state.profile.targetRole]);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    addSkill({
      name: trimmed,
      category: newSkillCategory,
      proficiency: 50,
      targetLevel: 85,
      acquired: false,
    });
    setNewSkillName("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              <BookOpen className="h-4 w-4" />
              <span>03. Learn & Upskill</span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
              Technical Skills & Curated Resources for {state.profile.targetRole}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Adjust your skill proficiency sliders or update course completion to dynamically recalculate your Readiness Score and Internship Skill Matches.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Skill Matrix */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-5">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Skill Proficiency Matrix
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Target benchmarks calibrated for {state.profile.targetRole}
          </p>

          <div className="mt-5 space-y-4">
            {state.skills.map((skill) => {
              const gap = Math.max(0, skill.targetLevel - skill.proficiency);
              return (
                <div key={skill.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-900 dark:text-white">
                      {skill.name}{" "}
                      <span className="font-normal text-slate-400">· {skill.category}</span>
                    </span>
                    <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {skill.proficiency}% / {skill.targetLevel}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={skill.proficiency}
                    aria-label={`${skill.name} proficiency`}
                    onChange={(e) => updateSkillProficiency(skill.id, Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-indigo-600"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {gap === 0 ? "Target benchmark achieved" : `${gap}% below target benchmark`}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Add Custom Skill */}
          <form onSubmit={handleAddSkill} className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Add Technical Skill</p>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="e.g., Rust, FastAPI, GraphQL"
                className="flex-1 min-w-[140px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <select
                value={newSkillCategory}
                onChange={(e) => setNewSkillCategory(e.target.value as SkillItem["category"])}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="Language">Language</option>
                <option value="Framework">Framework</option>
                <option value="Core Theory">Core Theory</option>
                <option value="Tooling">Tooling</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>
        </section>

        {/* Courses, Certifications & Languages */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Recommended Courses, Certifications & Languages
            </h3>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
              {["All", "Course", "Certification", "Language", "Documentation"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTypeFilter(tab)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    typeFilter === tab
                      ? "bg-white text-slate-900 shadow-xs dark:bg-indigo-600 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {sortedResources.map((res) => {
              const isTrackMatch = res.relevantRoles.includes(state.profile.targetRole);
              return (
                <article
                  key={res.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-indigo-600 dark:text-indigo-300">{res.type}</span>
                        <span aria-hidden="true">·</span>
                        <span>{res.provider}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{res.duration}</span>
                        {isTrackMatch && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                              Recommended for {state.profile.targetRole}
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                        {res.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Covers: {res.skillsCovered.join(" · ")}
                      </p>
                    </div>

                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Resource
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-1 items-center gap-3 min-w-[180px]">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            res.progress === 100 ? "bg-emerald-500" : "bg-indigo-600"
                          }`}
                          style={{ width: `${res.progress}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                        {res.progress}%
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateResourceProgress(res.id, Math.min(100, res.progress + 25))}
                        disabled={res.progress >= 100}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        +25% Progress
                      </button>
                      <button
                        type="button"
                        onClick={() => updateResourceProgress(res.id, res.progress === 100 ? 0 : 100)}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                          res.progress === 100
                            ? "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-indigo-600 text-white hover:bg-indigo-500"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {res.progress === 100 ? "Completed" : "Mark Complete"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
