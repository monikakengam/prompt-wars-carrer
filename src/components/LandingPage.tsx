import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Compass,
  FileText,
  FolderGit2,
  Map,
  MessageSquareCode,
  Sparkles,
  Trophy,
} from "lucide-react";
import { motion } from "motion/react";
import { useCareerOS } from "../context/CareerOSContext";
import { ModuleId } from "../types/careeros";

const MODULE_PREVIEW: Array<{
  num: string;
  id: ModuleId;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    num: "01",
    id: "discover",
    title: "Career Discovery",
    desc: "Interactive assessment matched by Gemini AI into ranked career trajectories with compatibility rationale.",
    icon: Compass,
  },
  {
    num: "02",
    id: "roadmap",
    title: "Execution Roadmap",
    desc: "Week-by-week milestones, deliverables, and interactive task checklists synced directly to your readiness score.",
    icon: Map,
  },
  {
    num: "03",
    id: "learn",
    title: "Learn & Upskill",
    desc: "Curated languages, courses, and certifications mapped to close your highest-impact skill gaps.",
    icon: BookOpen,
  },
  {
    num: "04",
    id: "projects",
    title: "Build & Showcase",
    desc: "AI-architected portfolio builds with difficulty tiers, tech stacks, deliverables, and resume impact statements.",
    icon: FolderGit2,
  },
  {
    num: "05",
    id: "opportunities",
    title: "Opportunities",
    desc: "Filterable hackathons, competitions, workshops, and scholarships ranked by target role relevance.",
    icon: Trophy,
  },
  {
    num: "06",
    id: "resume",
    title: "Professional Identity",
    desc: "AI-assisted ATS resume studio that pulls directly from your completed skills and portfolio projects.",
    icon: FileText,
  },
  {
    num: "07",
    id: "internships",
    title: "Internships & Jobs",
    desc: "Live skill-match scoring against sample roles, application tracking, and tailored AI interview prep.",
    icon: Briefcase,
  },
  {
    num: "08",
    id: "agent",
    title: "AI Career Agent",
    desc: "Context-aware Gemini mentor reading your live roadmap, projects, and skill gaps in real time.",
    icon: MessageSquareCode,
  },
];

export const LandingPage: React.FC = () => {
  const { setShowLanding, setActiveModule, state } = useCareerOS();
  const [imgFailed, setImgFailed] = useState(false);

  const openWorkspace = (targetModule: ModuleId = "dashboard") => {
    setActiveModule(targetModule);
    setShowLanding(false);
  };

  return (
    <div className="min-h-screen bg-[#060B19] text-white">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060B19]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            CareerOS
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#platform" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Platform
            </a>
            <a href="#modules" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Modules
            </a>
            <a href="#intelligence" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Intelligence
            </a>
            <button
              type="button"
              onClick={() => openWorkspace("discover")}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Assessment
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => openWorkspace("dashboard")}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all"
            >
              Launch Workspace
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Split Section */}
        <section className="mx-auto max-w-[1360px] px-6 pt-14 pb-12 lg:pt-20 lg:pb-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col justify-center lg:col-span-6"
            >
              <p className="text-xs font-medium tracking-wide text-indigo-300">
                AI-Powered Career Operating System · Built for Students & Early Builders
              </p>
              <h1
                className="mt-4 font-display font-bold tracking-tight text-white"
                style={{ fontSize: "clamp(2.25rem, 4vw, 3.6rem)", lineHeight: 1.08, textWrap: "balance" }}
              >
                Stop Guessing. Start Growing. Your Career Starts Here.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
                Unify career discovery, personalized execution roadmaps, skill gap diagnostics, portfolio project generation, ATS resume building, and an AI Career Agent inside one synchronized workspace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => openWorkspace("dashboard")}
                  className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all"
                >
                  Open Student Workspace
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openWorkspace("discover")}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-slate-100 hover:bg-white/10 transition-colors"
                >
                  Take AI Discovery Assessment
                </button>
              </div>

              <div className="mt-8 flex items-center gap-3 text-xs text-slate-400">
                <span>Demo Profile Ready: {state.profile.name}</span>
                <span aria-hidden="true">·</span>
                <span>{state.profile.university}</span>
                <span aria-hidden="true">·</span>
                <span>Track: {state.profile.targetRole}</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="lg:col-span-6"
            >
              <div className="relative h-full min-h-[320px] overflow-hidden rounded-2xl border border-white/10 bg-[#0B132B]">
                {!imgFailed ? (
                  <img
                    src="/src/assets/images/hero_careeros_workspace_1796281529320.jpg"
                    alt="CareerOS modern engineering studio workspace"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-8 text-center">
                    <Sparkles className="h-10 w-10 text-indigo-400" />
                    <p className="mt-3 font-display text-lg font-semibold text-white">CareerOS Studio</p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B19]/90 via-[#060B19]/25 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-indigo-300">Synchronized Career Architecture</p>
                    <p className="mt-1 font-display text-lg font-semibold text-white">
                      One Goal Change Updates All Eight Modules
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openWorkspace("agent")}
                    className="pointer-events-auto whitespace-nowrap shrink-0 rounded-lg border border-white/20 bg-[#060B19]/85 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-600 transition-colors"
                  >
                    Ask AI Career Agent
                  </button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 4-column summary strip below hero split */}
          <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 lg:grid-cols-4">
            <div className="bg-[#0B132B] px-6 py-5">
              <p className="font-mono text-2xl font-semibold tabular-nums text-white">08</p>
              <p className="mt-1 text-xs text-slate-300">Integrated Career Modules</p>
            </div>
            <div className="bg-[#0B132B] px-6 py-5">
              <p className="font-mono text-2xl font-semibold tabular-nums text-white">100%</p>
              <p className="mt-1 text-xs text-slate-300">Profile & Track Synchronization</p>
            </div>
            <div className="bg-[#0B132B] px-6 py-5">
              <p className="font-mono text-2xl font-semibold tabular-nums text-white">5 AI</p>
              <p className="mt-1 text-xs text-slate-300">Readiness, Gap & Action Engines</p>
            </div>
            <div className="bg-[#0B132B] px-6 py-5">
              <p className="font-mono text-2xl font-semibold tabular-nums text-white">Instant</p>
              <p className="mt-1 text-xs text-slate-300">LocalStorage Workspace Persistence</p>
            </div>
          </div>
        </section>

        {/* Platform Mechanism Bento Grid (Crisp White Contrast Section) */}
        <section id="platform" className="bg-white py-20 text-slate-900">
          <div className="mx-auto max-w-[1360px] px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-indigo-600">
                Unified Career Intelligence
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900" style={{ textWrap: "balance" }}>
                Built like an operating system, not disconnected checklists.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Select a career track once—say AI/ML Engineer—and watch your skill matrix, weekly roadmap, project recommendations, resume keywords, internship match scores, and AI mentor recalibrate together.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 lg:col-span-2">
                <p className="font-mono text-xs font-medium text-indigo-600">01. Cross-Module Synchronization</p>
                <h3 className="mt-3 font-display text-xl font-bold text-slate-900">
                  Change your target career and recalibrate every workflow in one click
                </h3>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600">
                  Students waste months chasing disconnected tutorials and generic resume templates. CareerOS ties every completed roadmap task, course, and portfolio build directly to your Career Readiness Score and internship skill-match percentage.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {["AI/ML Engineer", "Full-Stack Software Engineer", "Cloud & DevOps Architect", "Product Data Scientist"].map(
                    (track) => (
                      <button
                        key={track}
                        type="button"
                        onClick={() => openWorkspace("dashboard")}
                        className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:border-indigo-500 hover:text-indigo-700 transition-colors"
                      >
                        {track}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#0B132B] p-8 text-white">
                <p className="font-mono text-xs font-medium text-indigo-300">02. Five Embedded AI Engines</p>
                <h3 className="mt-3 font-display text-xl font-bold">
                  Continuous diagnostic intelligence
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  <li>AI Career Readiness Score (0–100)</li>
                  <li>AI Skill Gap Analyzer with hour estimates</li>
                  <li>AI Next Best Action prioritization</li>
                  <li>Personalized 6-week Career Roadmap</li>
                  <li>Weekly Career Progress Summary</li>
                </ul>
                <button
                  type="button"
                  onClick={() => openWorkspace("dashboard")}
                  className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-indigo-300 hover:text-white transition-colors"
                >
                  Inspect Smart Dashboard
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 8 Modules Section */}
        <section id="modules" className="border-t border-white/10 bg-[#060B19] py-20 text-white">
          <div className="mx-auto max-w-[1360px] px-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wide text-indigo-300">
                  Complete Student Lifecycle
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                  Eight interactive modules. Zero dead ends.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openWorkspace("dashboard")}
                className="whitespace-nowrap shrink-0 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Open Full Dashboard
              </button>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {MODULE_PREVIEW.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openWorkspace(item.id)}
                    className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B132B] p-6 text-left hover:border-indigo-500/60 hover:bg-[#101A3B] transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-indigo-300">{item.num}</span>
                        <Icon className="h-4 w-4 text-slate-400 group-hover:text-indigo-300 transition-colors" />
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        {item.desc}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 group-hover:text-white">
                      Open Module
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Intelligence & Demo Section */}
        <section id="intelligence" className="bg-white py-20 text-slate-900">
          <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-10 px-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-indigo-600">
                Ready for Live Demonstration
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
                Pre-loaded with Maya Lin&apos;s UC Berkeley profile—or customize your own in seconds.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Every form persists immediately to LocalStorage. Sample opportunities and sample internships are clearly labelled, and Gemini AI powers real-time discovery, roadmaps, project generation, resume tailoring, interview prep, and mentorship.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openWorkspace("dashboard")}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all"
              >
                Enter CareerOS Workspace
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#060B19] py-8 text-xs text-slate-400">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6">
          <span>CareerOS — AI-Powered Career Operating System</span>
          <span>Stop Guessing. Start Growing. Your Career Starts Here.</span>
        </div>
      </footer>
    </div>
  );
};
