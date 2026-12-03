import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  ApplicationStatus,
  CareerOSState,
  CareerRecommendation,
  ChatMessage,
  DiscoveryAnswers,
  LearningResource,
  ModuleId,
  ProjectItem,
  ResumeData,
  RoadmapMilestone,
  SkillGapAnalysis,
  SkillItem,
  StudentProfile,
  ThemeMode,
  WeeklyInsights,
} from "../types/careeros";
import { createDemoState, TRACK_TEMPLATES } from "../data/careerTracks";
import { ApiHealth, fetchApiHealth } from "../services/aiClient";

const STORAGE_KEY = "careeros_workspace_v1";
const THEME_KEY = "careeros_theme_v1";

interface CareerOSContextValue {
  state: CareerOSState;
  activeModule: ModuleId;
  setActiveModule: (mod: ModuleId) => void;
  showLanding: boolean;
  setShowLanding: (val: boolean) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  apiHealth: ApiHealth;
  refreshHealth: () => Promise<void>;
  setDemoMode: (val: boolean) => void;
  readinessScore: number;
  roadmapCompletion: number;
  skillsProgress: number;
  completedProjectsCount: number;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  updateDiscoveryAnswers: (answers: DiscoveryAnswers) => void;
  setRecommendations: (recs: CareerRecommendation[]) => void;
  adoptCareerTrack: (roleTitle: string, coreSkills?: string[]) => void;
  toggleRoadmapTask: (milestoneId: string, taskId: string) => void;
  addRoadmapTask: (milestoneId: string, label: string) => void;
  setRoadmap: (milestones: RoadmapMilestone[]) => void;
  updateSkillProficiency: (skillId: string, proficiency: number) => void;
  addSkill: (skill: Omit<SkillItem, "id">) => void;
  updateResourceProgress: (resourceId: string, progress: number) => void;
  addProject: (project: ProjectItem) => void;
  updateProjectStatus: (projectId: string, status: ProjectItem["status"]) => void;
  toggleOpportunityBookmark: (opportunityId: string) => void;
  updateResume: (patch: Partial<ResumeData>) => void;
  updateInternshipStatus: (internshipId: string, status: ApplicationStatus) => void;
  appendChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
  setSkillGapAnalysis: (analysis: SkillGapAnalysis | null) => void;
  setWeeklyInsights: (insights: WeeklyInsights | null) => void;
  resetToDemoProfile: () => void;
  getStudentSnapshot: () => Record<string, unknown>;
}

const CareerOSContext = createContext<CareerOSContextValue | null>(null);

function loadInitialState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CareerOSState;
      if (parsed && parsed.profile && Array.isArray(parsed.skills)) {
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to demo state
  }
  return createDemoState();
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage read error
  }
  return "dark";
}

export const CareerOSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CareerOSState>(loadInitialState);
  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [apiHealth, setApiHealth] = useState<ApiHealth>({
    status: "checking",
    aiConfigured: true,
    model: "gemini-4-hydrogen",
  });

  // Sync theme class on documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore quota errors
    }
  }, [theme]);

  // Persist workspace state to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const refreshHealth = async () => {
    const health = await fetchApiHealth();
    setApiHealth(health);
  };

  useEffect(() => {
    refreshHealth();
  }, []);

  // Computed metrics across all modules
  const { readinessScore, roadmapCompletion, skillsProgress, completedProjectsCount } = useMemo(() => {
    const allTasks = state.roadmap.flatMap((m) => m.tasks);
    const doneTasks = allTasks.filter((t) => t.completed).length;
    const roadmapPct = allTasks.length ? Math.round((doneTasks / allTasks.length) * 100) : 0;

    const avgSkillRatio = state.skills.length
      ? state.skills.reduce((acc, s) => acc + Math.min(1, s.proficiency / Math.max(1, s.targetLevel)), 0) /
        state.skills.length
      : 0;
    const skillsPct = Math.round(avgSkillRatio * 100);

    const completedProj = state.projects.filter((p) => p.status === "Completed").length;
    const projectScore = Math.min(100, completedProj * 35 + state.projects.filter((p) => p.status === "In Progress").length * 15);

    const completedCourses = state.resources.filter((r) => r.status === "Completed").length;
    const learningPct = state.resources.length
      ? Math.round(state.resources.reduce((acc, r) => acc + r.progress, 0) / state.resources.length)
      : 0;
    const resumeReady = state.resume.professionalSummary.trim().length > 40 ? 100 : 50;

    const overall = Math.min(
      99,
      Math.round(
        skillsPct * 0.35 +
          roadmapPct * 0.25 +
          projectScore * 0.2 +
          (learningPct * 0.1 + (completedCourses > 0 ? 5 : 0)) +
          resumeReady * 0.1
      )
    );

    return {
      readinessScore: overall,
      roadmapCompletion: roadmapPct,
      skillsProgress: skillsPct,
      completedProjectsCount: completedProj,
    };
  }, [state.roadmap, state.skills, state.projects, state.resources, state.resume]);

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  const setDemoMode = (val: boolean) =>
    setState((prev) => ({ ...prev, demoMode: val, lastUpdated: new Date().toISOString() }));

  const updateProfile = (patch: Partial<StudentProfile>) =>
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
      resume: {
        ...prev.resume,
        fullName: patch.name ?? prev.resume.fullName,
        email: patch.email ?? prev.resume.email,
        educationSchool: patch.university ?? prev.resume.educationSchool,
        educationDegree: patch.major ?? prev.resume.educationDegree,
        educationGrad: patch.graduationYear ?? prev.resume.educationGrad,
        educationGpa: patch.gpa ?? prev.resume.educationGpa,
      },
      lastUpdated: new Date().toISOString(),
    }));

  const updateDiscoveryAnswers = (answers: DiscoveryAnswers) =>
    setState((prev) => ({ ...prev, discoveryAnswers: answers, lastUpdated: new Date().toISOString() }));

  const setRecommendations = (recs: CareerRecommendation[]) =>
    setState((prev) => ({ ...prev, recommendations: recs, lastUpdated: new Date().toISOString() }));

  const adoptCareerTrack = (roleTitle: string, coreSkills?: string[]) => {
    setState((prev) => {
      const template = TRACK_TEMPLATES[roleTitle];
      if (template) {
        return {
          ...prev,
          profile: {
            ...prev.profile,
            targetRole: template.role,
            careerGoalStatement: `Become internship-ready as a ${template.role} for upcoming recruiting cycles.`,
          },
          skills: template.skills,
          roadmap: template.roadmap,
          projects: [
            ...template.projectIdeas,
            ...prev.projects.filter((p) => !template.projectIdeas.some((tp) => tp.id === p.id) && p.status === "Completed"),
          ].slice(0, 6),
          resume: {
            ...prev.resume,
            headline: `${template.role} Candidate · ${template.skills
              .slice(0, 3)
              .map((s) => s.name)
              .join(" · ")}`,
            atsKeywords: template.skills.map((s) => s.name),
          },
          skillGapAnalysis: null,
          lastUpdated: new Date().toISOString(),
        };
      }

      // Custom AI-discovered career role
      const customSkills: SkillItem[] = (coreSkills && coreSkills.length > 0 ? coreSkills : ["Python", "System Design", "SQL"]).map(
        (name, idx) => ({
          id: `sk-custom-${idx}`,
          name,
          category: idx % 2 === 0 ? "Core Theory" : "Tooling",
          proficiency: idx === 0 ? 70 : 45,
          targetLevel: 85,
          acquired: idx === 0,
        })
      );

      return {
        ...prev,
        profile: {
          ...prev.profile,
          targetRole: roleTitle,
          careerGoalStatement: `Build portfolio proof and core readiness for ${roleTitle} roles.`,
        },
        skills: customSkills,
        resume: {
          ...prev.resume,
          headline: `${roleTitle} Candidate · ${customSkills
            .slice(0, 3)
            .map((s) => s.name)
            .join(" · ")}`,
          atsKeywords: customSkills.map((s) => s.name),
        },
        skillGapAnalysis: null,
        lastUpdated: new Date().toISOString(),
      };
    });
  };

  const toggleRoadmapTask = (milestoneId: string, taskId: string) =>
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((m) =>
        m.id === milestoneId
          ? {
              ...m,
              tasks: m.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
            }
          : m
      ),
      lastUpdated: new Date().toISOString(),
    }));

  const addRoadmapTask = (milestoneId: string, label: string) =>
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((m) =>
        m.id === milestoneId
          ? {
              ...m,
              tasks: [...m.tasks, { id: `task-${Date.now()}`, label, completed: false }],
            }
          : m
      ),
      lastUpdated: new Date().toISOString(),
    }));

  const setRoadmap = (milestones: RoadmapMilestone[]) =>
    setState((prev) => ({ ...prev, roadmap: milestones, lastUpdated: new Date().toISOString() }));

  const updateSkillProficiency = (skillId: string, proficiency: number) =>
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id === skillId
          ? {
              ...s,
              proficiency: Math.max(0, Math.min(100, proficiency)),
              acquired: proficiency >= 60,
            }
          : s
      ),
      lastUpdated: new Date().toISOString(),
    }));

  const addSkill = (skill: Omit<SkillItem, "id">) =>
    setState((prev) => ({
      ...prev,
      skills: [...prev.skills, { ...skill, id: `sk-${Date.now()}` }],
      lastUpdated: new Date().toISOString(),
    }));

  const updateResourceProgress = (resourceId: string, progress: number) =>
    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) => {
        if (r.id !== resourceId) return r;
        const clamped = Math.max(0, Math.min(100, progress));
        const status: LearningResource["status"] =
          clamped === 100 ? "Completed" : clamped > 0 ? "In Progress" : "Not Started";
        return { ...r, progress: clamped, status };
      }),
      lastUpdated: new Date().toISOString(),
    }));

  const addProject = (project: ProjectItem) =>
    setState((prev) => ({
      ...prev,
      projects: [project, ...prev.projects.filter((p) => p.id !== project.id)],
      lastUpdated: new Date().toISOString(),
    }));

  const updateProjectStatus = (projectId: string, status: ProjectItem["status"]) =>
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, status } : p)),
      lastUpdated: new Date().toISOString(),
    }));

  const toggleOpportunityBookmark = (opportunityId: string) =>
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) => (o.id === opportunityId ? { ...o, bookmarked: !o.bookmarked } : o)),
      lastUpdated: new Date().toISOString(),
    }));

  const updateResume = (patch: Partial<ResumeData>) =>
    setState((prev) => ({
      ...prev,
      resume: { ...prev.resume, ...patch },
      lastUpdated: new Date().toISOString(),
    }));

  const updateInternshipStatus = (internshipId: string, status: ApplicationStatus) =>
    setState((prev) => ({
      ...prev,
      internships: prev.internships.map((i) => (i.id === internshipId ? { ...i, status } : i)),
      lastUpdated: new Date().toISOString(),
    }));

  const appendChatMessage = (msg: ChatMessage) =>
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, msg],
      lastUpdated: new Date().toISOString(),
    }));

  const clearChat = () =>
    setState((prev) => ({
      ...prev,
      chatMessages: [
        {
          id: `msg-reset-${Date.now()}`,
          role: "assistant",
          content: `Chat cleared. I am tuned to your ${prev.profile.targetRole} track—ask me about skills, projects, resume bullets, or upcoming interviews.`,
          timestamp: new Date().toISOString(),
        },
      ],
      lastUpdated: new Date().toISOString(),
    }));

  const setSkillGapAnalysis = (analysis: SkillGapAnalysis | null) =>
    setState((prev) => ({ ...prev, skillGapAnalysis: analysis }));

  const setWeeklyInsights = (insights: WeeklyInsights | null) =>
    setState((prev) => ({ ...prev, weeklyInsights: insights }));

  const resetToDemoProfile = () => {
    const fresh = createDemoState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  };

  const getStudentSnapshot = () => ({
    name: state.profile.name,
    university: state.profile.university,
    major: state.profile.major,
    graduationYear: state.profile.graduationYear,
    targetRole: state.profile.targetRole,
    careerGoalStatement: state.profile.careerGoalStatement,
    readinessScore,
    roadmapCompletion,
    skillsProgress,
    skills: state.skills.map((s) => ({ name: s.name, proficiency: s.proficiency, targetLevel: s.targetLevel })),
    incompleteRoadmapTasks: state.roadmap
      .flatMap((m) => m.tasks.filter((t) => !t.completed).map((t) => `Week ${m.week}: ${t.label}`))
      .slice(0, 8),
    projects: state.projects.map((p) => ({ title: p.title, status: p.status, technologies: p.technologies })),
    learningInProgress: state.resources
      .filter((r) => r.status !== "Completed")
      .map((r) => ({ title: r.title, progress: r.progress })),
    bookmarkedOpportunities: state.opportunities.filter((o) => o.bookmarked).map((o) => o.title),
    internshipPipeline: state.internships
      .filter((i) => i.status !== "Not Applied")
      .map((i) => ({ title: i.title, company: i.company, status: i.status })),
  });

  return (
    <CareerOSContext.Provider
      value={{
        state,
        activeModule,
        setActiveModule,
        showLanding,
        setShowLanding,
        theme,
        toggleTheme,
        apiHealth,
        refreshHealth,
        setDemoMode,
        readinessScore,
        roadmapCompletion,
        skillsProgress,
        completedProjectsCount,
        updateProfile,
        updateDiscoveryAnswers,
        setRecommendations,
        adoptCareerTrack,
        toggleRoadmapTask,
        addRoadmapTask,
        setRoadmap,
        updateSkillProficiency,
        addSkill,
        updateResourceProgress,
        addProject,
        updateProjectStatus,
        toggleOpportunityBookmark,
        updateResume,
        updateInternshipStatus,
        appendChatMessage,
        clearChat,
        setSkillGapAnalysis,
        setWeeklyInsights,
        resetToDemoProfile,
        getStudentSnapshot,
      }}
    >
      {children}
    </CareerOSContext.Provider>
  );
};

export function useCareerOS() {
  const ctx = useContext(CareerOSContext);
  if (!ctx) throw new Error("useCareerOS must be used inside CareerOSProvider");
  return ctx;
}
