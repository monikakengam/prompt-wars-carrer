import {
  CareerRecommendation,
  ChatMessage,
  DiscoveryAnswers,
  InterviewQuestion,
  ProjectItem,
  RoadmapMilestone,
  SkillGapAnalysis,
  SkillItem,
  WeeklyInsights,
} from "../types/careeros";
import { TRACK_TEMPLATES } from "../data/careerTracks";

export interface ApiHealth {
  status: string;
  aiConfigured: boolean;
  model: string;
}

export class AiServiceError extends Error {
  code?: string;
  status: number;

  constructor(message: string, status = 500, code?: string) {
    super(message);
    this.name = "AiServiceError";
    this.status = status;
    this.code = code;
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AiServiceError(
      data?.error || `Request failed with status ${res.status}`,
      res.status,
      data?.code
    );
  }
  return data as T;
}

export async function fetchApiHealth(): Promise<ApiHealth> {
  const res = await fetch("/api/health");
  if (!res.ok) {
    return { status: "error", aiConfigured: false, model: "gemini-4-hydrogen" };
  }
  return (await res.json()) as ApiHealth;
}

export async function discoverCareers(
  answers: DiscoveryAnswers,
  useDemoMode: boolean
): Promise<{ recommendations: CareerRecommendation[]; fromDemo: boolean }> {
  if (useDemoMode) {
    return { recommendations: buildDemoRecommendations(answers), fromDemo: true };
  }
  const data = await postJson<{ recommendations: CareerRecommendation[] }>("/api/ai/discover", answers);
  return { recommendations: data.recommendations, fromDemo: false };
}

export async function generateRoadmap(
  params: { targetRole: string; currentSkills: string[]; education: string; weeks?: number },
  useDemoMode: boolean
): Promise<{ milestones: RoadmapMilestone[]; fromDemo: boolean }> {
  if (useDemoMode) {
    const template = TRACK_TEMPLATES[params.targetRole];
    if (template) {
      return { milestones: template.roadmap, fromDemo: true };
    }
    return {
      milestones: [
        {
          id: "demo-rm-1",
          week: 1,
          title: `${params.targetRole} Core Foundations`,
          focusArea: "Role Fundamentals & Tooling Setup",
          deliverable: "Starter repository with clean architecture README",
          tasks: [
            { id: "d1-1", label: `Audit core skills required for ${params.targetRole}`, completed: false },
            { id: "d1-2", label: "Configure local development environment and testing setup", completed: false },
            { id: "d1-3", label: "Complete foundational practice mini-project", completed: false },
          ],
        },
        {
          id: "demo-rm-2",
          week: 2,
          title: "Applied Flagship Build",
          focusArea: "End-to-End Implementation & Testing",
          deliverable: "Deployed prototype with live demo video",
          tasks: [
            { id: "d2-1", label: "Build primary API / core computational module", completed: false },
            { id: "d2-2", label: "Add automated validation and benchmark metrics", completed: false },
            { id: "d2-3", label: "Publish case study write-up to portfolio", completed: false },
          ],
        },
      ],
      fromDemo: true,
    };
  }

  const data = await postJson<{
    milestones: Array<{
      id: string;
      week: number;
      title: string;
      focusArea: string;
      deliverable: string;
      tasks: Array<{ id: string; label: string }>;
    }>;
  }>("/api/ai/roadmap", params);

  return {
    milestones: data.milestones.map((m) => ({
      ...m,
      tasks: m.tasks.map((t) => ({ ...t, completed: false })),
    })),
    fromDemo: false,
  };
}

export async function analyzeSkillGap(
  params: {
    targetRole: string;
    skills: SkillItem[];
    completedProjects: number;
    roadmapPercent: number;
  },
  useDemoMode: boolean
): Promise<{ analysis: SkillGapAnalysis; fromDemo: boolean }> {
  if (useDemoMode) {
    const missing = params.skills
      .filter((s) => s.proficiency < s.targetLevel)
      .sort((a, b) => b.targetLevel - b.proficiency - (a.targetLevel - a.proficiency))
      .slice(0, 3)
      .map((s) => ({
        skill: s.name,
        priority: s.proficiency < 50 ? "High" : "Medium",
        reason: `Currently at ${s.proficiency}% vs. ${s.targetLevel}% target benchmark for ${params.targetRole}.`,
        estimatedHours: Math.max(4, Math.round((s.targetLevel - s.proficiency) / 4)),
      }));

    return {
      analysis: {
        summary: `Sample Demo Analysis for ${params.targetRole}: You have ${params.completedProjects} completed portfolio project(s) and ${params.roadmapPercent}% roadmap progress.`,
        strongestAssets: params.skills
          .filter((s) => s.proficiency >= 70)
          .slice(0, 3)
          .map((s) => `${s.name} (${s.proficiency}%)`),
        missingSkills: missing,
        nextBestAction: {
          title: missing[0] ? `Close ${missing[0].skill} gap via hands-on build` : `Ship flagship ${params.targetRole} project`,
          rationale: "Prioritizing your highest-delta skill increases internship match scores fastest.",
          estimatedTime: "3–4 hrs",
          module: "learn",
        },
      },
      fromDemo: true,
    };
  }

  const data = await postJson<{ analysis: SkillGapAnalysis }>("/api/ai/skills-gap", params);
  return { analysis: data.analysis, fromDemo: false };
}

export async function generateProjectIdeas(
  params: { targetRole: string; difficulty: string; focusTopic: string; currentSkills: string[] },
  useDemoMode: boolean
): Promise<{ projects: ProjectItem[]; fromDemo: boolean }> {
  if (useDemoMode) {
    return {
      projects: [
        {
          id: `demo-proj-${Date.now()}`,
          title: `${params.targetRole} Telemetry & Evaluation Workbench (Sample)`,
          difficulty: (params.difficulty as ProjectItem["difficulty"]) || "Intermediate",
          estimatedTime: "2 Weeks",
          technologies: params.currentSkills.slice(0, 4).length ? params.currentSkills.slice(0, 4) : ["Python", "TypeScript", "Docker"],
          description: `Sample Demo Project focused on ${params.focusTopic || params.targetRole}: build an instrumented workflow with automated benchmarks and a clean interactive review interface.`,
          deliverables: [
            "Modular core service with unit tests",
            "Reproducible evaluation benchmark script",
            "Concise architecture diagram & README",
          ],
          impactStatement: `Built an automated ${params.targetRole} workbench cutting manual verification time by 45% across test runs.`,
          status: "Idea",
        },
      ],
      fromDemo: true,
    };
  }

  const data = await postJson<{ projects: Omit<ProjectItem, "status">[] }>("/api/ai/projects", params);
  return {
    projects: data.projects.map((p) => ({ ...p, status: "Idea" })),
    fromDemo: false,
  };
}

export async function enhanceResumeWithAi(
  params: {
    targetRole: string;
    name: string;
    education: string;
    skills: string[];
    projects: Array<{ title: string; impactStatement: string; technologies: string[] }>;
    experienceNotes: string;
  },
  useDemoMode: boolean
): Promise<{
  resumeContent: {
    headline: string;
    professionalSummary: string;
    projectBullets: Array<{ projectTitle: string; bullets: string[] }>;
    atsKeywords: string[];
  };
  fromDemo: boolean;
}> {
  if (useDemoMode) {
    return {
      resumeContent: {
        headline: `${params.targetRole} Candidate · ${params.skills.slice(0, 3).join(" · ")}`,
        professionalSummary: `${params.education} candidate targeting ${params.targetRole} roles. Hands-on experience with ${params.skills
          .slice(0, 5)
          .join(", ")}, with ${params.projects.length} portfolio project(s) emphasizing measurable engineering outcomes.`,
        projectBullets: params.projects.map((p) => ({
          projectTitle: p.title,
          bullets: [p.impactStatement, `Implemented using ${p.technologies.join(", ")} with reproducible documentation.`],
        })),
        atsKeywords: params.skills.slice(0, 8),
      },
      fromDemo: true,
    };
  }

  const data = await postJson<{
    resumeContent: {
      headline: string;
      professionalSummary: string;
      projectBullets: Array<{ projectTitle: string; bullets: string[] }>;
      atsKeywords: string[];
    };
  }>("/api/ai/resume", params);
  return { resumeContent: data.resumeContent, fromDemo: false };
}

export async function generateInterviewPrep(
  params: { roleTitle: string; company: string; requiredSkills: string[]; studentSkills: string[] },
  useDemoMode: boolean
): Promise<{ questions: InterviewQuestion[]; fromDemo: boolean }> {
  if (useDemoMode) {
    return {
      questions: [
        {
          id: "demo-iq-1",
          category: "Technical Architecture",
          question: `How would you design and evaluate a core ${params.roleTitle} workflow using ${params.requiredSkills.slice(0, 2).join(" and ")}?`,
          whyAsked: "Tests practical systems thinking and trade-off awareness beyond textbook definitions.",
          answerFramework: "Clarify constraints -> Outline data/API flow -> Explain failure modes -> State evaluation metrics.",
          keyPoints: ["Latency vs. accuracy trade-offs", "Measurable validation metrics", "Error handling & observability"],
        },
        {
          id: "demo-iq-2",
          category: "Behavioral (STAR)",
          question: "Tell me about a technical bottleneck you diagnosed in a recent project and how you verified the fix.",
          whyAsked: "Evaluates debugging ownership, rigor, and communication clarity.",
          answerFramework: "Situation -> Task -> Action (specific profiling/testing steps) -> Quantified Result.",
          keyPoints: ["Baseline measurement before fix", "Root-cause isolation", "Quantified improvement"],
        },
      ],
      fromDemo: true,
    };
  }

  const data = await postJson<{ questions: InterviewQuestion[] }>("/api/ai/interview-prep", params);
  return { questions: data.questions, fromDemo: false };
}

export async function generateWeeklyInsights(
  studentContext: unknown,
  useDemoMode: boolean
): Promise<{ insights: WeeklyInsights; fromDemo: boolean }> {
  if (useDemoMode) {
    return {
      insights: {
        headline: "Sample Weekly Review: Steady progress across roadmap tasks and portfolio impact.",
        wins: [
          "Maintained consistent weekly skill progression across core target competencies.",
          "Kept portfolio projects aligned with target internship requirements.",
        ],
        focusNextWeek: "Complete two remaining roadmap tasks and run a targeted mock interview session.",
        nextBestAction: {
          title: "Review Skill Gaps & Complete Next Roadmap Milestone",
          rationale: "Bridging top missing skills creates immediate upward lift in internship match scores.",
          module: "roadmap",
          estimatedTime: "45 mins",
        },
      },
      fromDemo: true,
    };
  }

  const data = await postJson<{ insights: WeeklyInsights }>("/api/ai/insights", { studentContext });
  return { insights: data.insights, fromDemo: false };
}

export async function askCareerAgent(
  params: {
    message: string;
    history: Array<{ role: "user" | "assistant"; content: string }>;
    studentContext: Record<string, unknown>;
  },
  useDemoMode: boolean
): Promise<{ reply: string; fromDemo: boolean }> {
  if (useDemoMode) {
    const role = String(params.studentContext.targetRole || "your target role");
    const readiness = String(params.studentContext.readinessScore || "74");
    return {
      reply: `[Demo Mode Response] Based on your ${role} workspace (${readiness}% Career Readiness), here is a focused recommendation for "${params.message}":\n\n1. Prioritize closing your highest-priority missing skills in the Learn & Upskill module.\n2. Convert your active project into a completed portfolio artifact with quantified metrics.\n3. Use Professional Identity to sync those project bullets into your ATS resume before applying to open sample internships.`,
      fromDemo: true,
    };
  }

  const data = await postJson<{ reply: string }>("/api/ai/agent", params);
  return { reply: data.reply, fromDemo: false };
}

function buildDemoRecommendations(answers: DiscoveryAnswers): CareerRecommendation[] {
  const combined = `${answers.interests} ${answers.skills} ${answers.goals}`.toLowerCase();
  const tracks: CareerRecommendation[] = [
    {
      id: "demo-aiml",
      title: "AI/ML Engineer",
      matchScore: combined.includes("ai") || combined.includes("ml") || combined.includes("python") ? 95 : 83,
      summary: "Build, fine-tune, and evaluate intelligent ML & LLM systems from prototype to production.",
      whyItFits: "Aligned with analytical problem solving, Python tooling, and applied AI product curiosity.",
      salaryRange: "$135K – $185K",
      coreSkills: ["Python", "PyTorch", "LLM & RAG Pipelines", "Model Evaluation", "MLOps"],
      firstSteps: ["Build a grounded RAG evaluation project", "Containerize an inference API"],
    },
    {
      id: "demo-fs",
      title: "Full-Stack Software Engineer",
      matchScore: combined.includes("web") || combined.includes("react") || combined.includes("typescript") ? 94 : 86,
      summary: "Architect responsive TypeScript interfaces, reliable backend APIs, and scalable data models.",
      whyItFits: "Ideal for builders who enjoy end-to-end product ownership and rapid user-facing iteration.",
      salaryRange: "$120K – $165K",
      coreSkills: ["TypeScript", "React", "Node.js", "PostgreSQL", "Automated Testing"],
      firstSteps: ["Ship a tested full-stack SaaS workflow", "Master SQL indexing and API security"],
    },
    {
      id: "demo-ds",
      title: "Product Data Scientist",
      matchScore: combined.includes("data") || combined.includes("analytics") || combined.includes("sql") ? 91 : 79,
      summary: "Drive product strategy through causal experimentation, cohort analysis, and predictive modeling.",
      whyItFits: "Bridges quantitative modeling with clear product storytelling.",
      salaryRange: "$118K – $158K",
      coreSkills: ["Python", "SQL", "A/B Testing", "Metric Trees", "Causal Inference"],
      firstSteps: ["Publish a retention & A/B experimentation case study", "Practice window-function SQL"],
    },
  ];
  return tracks.sort((a, b) => b.matchScore - a.matchScore);
}

export function createChatMessage(role: ChatMessage["role"], content: string, isDemo = false): ChatMessage {
  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role,
    content,
    timestamp: new Date().toISOString(),
    isDemo,
  };
}
