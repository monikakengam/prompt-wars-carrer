import React, { useMemo, useState } from "react";
import { Bookmark, Search, Trophy } from "lucide-react";
import { useCareerOS } from "../context/CareerOSContext";

export const OpportunitiesModule: React.FC = () => {
  const { state, toggleOpportunityBookmark } = useCareerOS();

  const [category, setCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.opportunities
      .filter((o) => category === "All" || o.category === category)
      .filter((o) => !onlyBookmarked || o.bookmarked)
      .filter(
        (o) =>
          !q ||
          o.title.toLowerCase().includes(q) ||
          o.organizer.toLowerCase().includes(q) ||
          o.description.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const aMatch = a.relevantRoles.includes(state.profile.targetRole) ? 1 : 0;
        const bMatch = b.relevantRoles.includes(state.profile.targetRole) ? 1 : 0;
        if (bMatch !== aMatch) return bMatch - aMatch;
        return a.deadline.localeCompare(b.deadline);
      });
  }, [state.opportunities, category, onlyBookmarked, search, state.profile.targetRole]);

  return (
    <div className="space-y-6">
      {/* Header & Notice */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              <Trophy className="h-4 w-4" />
              <span>05. Opportunities · Sample Listings</span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
              Hackathons, Competitions, Workshops & Scholarships
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Ranked for your <strong className="text-slate-900 dark:text-white">{state.profile.targetRole}</strong> goal. All items below are clearly labelled sample opportunities for hackathon prototyping.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {state.opportunities.filter((o) => o.bookmarked).length} bookmarked
          </span>
        </div>

        {/* Filters & Search */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {["All", "Hackathon", "Competition", "Workshop", "Scholarship"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? "bg-white text-slate-900 shadow-xs dark:bg-indigo-600 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search opportunities..."
                className="rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={() => setOnlyBookmarked(!onlyBookmarked)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                onlyBookmarked
                  ? "border-indigo-500 bg-indigo-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              Bookmarked Only
            </button>
          </div>
        </div>
      </section>

      {/* Opportunity Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-[#0B132B] dark:text-slate-400">
          No sample opportunities match your current filters. Clear your search or category filter to view all listings.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((opp) => {
            const matchesTrack = opp.relevantRoles.includes(state.profile.targetRole);
            return (
              <article
                key={opp.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-indigo-600 dark:text-indigo-300">{opp.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.format}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">Deadline {opp.deadline}</span>
                      {matchesTrack && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            Matches {state.profile.targetRole}
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleOpportunityBookmark(opp.id)}
                      aria-label={opp.bookmarked ? `Remove bookmark for ${opp.title}` : `Bookmark ${opp.title}`}
                      className={`rounded-lg p-2 transition-colors shrink-0 ${
                        opp.bookmarked
                          ? "bg-indigo-600/15 text-indigo-600 dark:text-indigo-300"
                          : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${opp.bookmarked ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {opp.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Organized by {opp.organizer} · Sample Prototype Listing
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {opp.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{opp.prizeOrBenefit}</span>
                  <span className="text-slate-400">Relevant: {opp.relevantRoles.join(", ")}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
