export type ModuleId =
  | "dashboard"
  | "discover"
  | "roadmap"
  | "learn"
  | "projects"
  | "opportunities"
  | "resume"
  | "internships"
  | "agent";

export type ThemeMode = "light" | "dark";

export interface SkillItem {
  id: string;
  name: string;
  category: "Language" | "Framework" | "Core Theory" | "Tooling";
  proficiency: number; // 0 to 100
  targetLevel: number; // 0 to 100
  acquired: boolean;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  matchScore: number;
  summary: string;
  whyItFits: string;
  salaryRange: string;
  coreSkills: string[];
  firstSteps: string[];
}

export interface RoadmapTask {
  id: string;
  label: string;
  completed: boolean;
}

export interface RoadmapMilestone {
  id: string;
  week: number;
  title: string;
  focusArea: string;
  deliverable: string;
  tasks: RoadmapTask[];
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  type: "Course" | "Certification" | "Language" | "Documentation";
  duration: string;
  relevantRoles: string[];
  skillsCovered: string[];
  progress: number; // 0 to 100
  status: "Not Started" | "In Progress" | "Completed";
  url: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | string;
  estimatedTime: string;
  technologies: string[];
  description: string;
  deliverables: string[];
  impactStatement: string;
  status: "Idea" | "In Progress" | "Completed";
  githubUrl?: string;
  liveUrl?: string;
  relevantRoles?: string[];
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: "Hackathon" | "Competition" | "Workshop" | "Scholarship";
  deadline: string;
  format: "Online" | "Hybrid" | "In-Person";
  prizeOrBenefit: string;
  relevantRoles: string[];
  description: string;
  bookmarked: boolean;
  isSample: true;
}

export interface ResumeExperience {
  id: string;
  role: string;
  organization: string;
  duration: string;
  bullets: string[];
}

export interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  headline: string;
  professionalSummary: string;
  educationSchool: string;
  educationDegree: string;
  educationGrad: string;
  educationGpa: string;
  experiences: ResumeExperience[];
  atsKeywords: string[];
}

export type ApplicationStatus = "Not Applied" | "Saved" | "Applied" | "Interviewing" | "Offer";

export interface InternshipItem {
  id: string;
  title: string;
  company: string;
  location: string;
  type: "Summer Internship" | "Co-op" | "Entry-Level Role";
  compensation: string;
  eligibility: string;
  requiredSkills: string[];
  relevantRoles: string[];
  deadline: string;
  status: ApplicationStatus;
  isSample: true;
}

export interface InterviewQuestion {
  id: string;
  category: string;
  question: string;
  whyAsked: string;
  answerFramework: string;
  keyPoints: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  isDemo?: boolean;
}

export interface SkillGapAnalysis {
  summary: string;
  strongestAssets: string[];
  missingSkills: {
    skill: string;
    priority: string;
    reason: string;
    estimatedHours: number;
  }[];
  nextBestAction: {
    title: string;
    rationale: string;
    estimatedTime: string;
    module: string;
  };
}

export interface WeeklyInsights {
  headline: string;
  wins: string[];
  focusNextWeek: string;
  nextBestAction: {
    title: string;
    rationale: string;
    module: string;
    estimatedTime: string;
  };
}

export interface StudentProfile {
  name: string;
  email: string;
  avatarUrl: string;
  university: string;
  major: string;
  graduationYear: string;
  gpa: string;
  targetRole: string;
  interests: string;
  workStyle: string;
  careerGoalStatement: string;
  weeklyHoursAvailable: number;
}

export interface DiscoveryAnswers {
  interests: string;
  skills: string;
  education: string;
  workStyle: string;
  goals: string;
}

export interface CareerOSState {
  profile: StudentProfile;
  discoveryAnswers: DiscoveryAnswers;
  recommendations: CareerRecommendation[];
  skills: SkillItem[];
  roadmap: RoadmapMilestone[];
  resources: LearningResource[];
  projects: ProjectItem[];
  opportunities: OpportunityItem[];
  resume: ResumeData;
  internships: InternshipItem[];
  chatMessages: ChatMessage[];
  skillGapAnalysis: SkillGapAnalysis | null;
  weeklyInsights: WeeklyInsights | null;
  demoMode: boolean;
  lastUpdated: string;
}
