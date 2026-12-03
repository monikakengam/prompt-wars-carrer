import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

function getApiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === "MY_GEMINI_API_KEY") {
    return undefined;
  }
  return key;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function safeParseJson<T>(raw: string | undefined, fallbackMsg: string): T {
  if (!raw) {
    throw new Error(fallbackMsg);
  }
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned) as T;
}

function handleAiError(res: express.Response, err: unknown) {
  console.error("[CareerOS AI Error]", err);
  const message =
    err instanceof Error ? err.message : "Unexpected error communicating with Gemini AI.";

  if (message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED") || message.includes("403")) {
    return res.status(403).json({
      error: "Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.",
      code: "API_KEY_INVALID",
    });
  }
  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return res.status(429).json({
      error: "Gemini API rate limit reached. Please retry in a few moments or switch to Demo Mode.",
      code: "RATE_LIMITED",
    });
  }
  return res.status(500).json({
    error: message,
    code: "AI_REQUEST_FAILED",
  });
}

function requireAi(res: express.Response): GoogleGenAI | null {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error:
        "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets, or activate Demo Mode to preview sample outputs.",
      code: "API_UNAVAILABLE",
    });
    return null;
  }
  return ai;
}

function clampString(val: unknown, maxLen = 4000): string {
  if (typeof val !== "string") return "";
  return val.slice(0, maxLen).trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Health check endpoint (never exposes secrets)
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      aiConfigured: Boolean(getApiKey()),
      model: MODEL_NAME,
    });
  });

  // 1. Career Discovery Assessment
  app.post("/api/ai/discover", async (req, res) => {
    const ai = requireAi(res);
    if (!ai) return;

    try {
      const interests = clampString(req.body?.interests, 1500);
      const skills = clampString(req.body?.skills, 1500);
      const education = clampString(req.body?.education, 1000);
      const workStyle = clampString(req.body?.workStyle, 1000);
      const goals = clampString(req.body?.goals, 1500);

      if (!interests && !skills && !goals) {
        return res.status(400).json({ error: "Please provide your interests, skills, or career goals." });
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Analyze this student's career profile and recommend 3 distinct, realistic career paths tailored to them:
Education: ${education || "University student"}
Current Skills: ${skills || "General programming"}
Interests: ${interests || "Technology and problem solving"}
Preferred Work Style: ${workStyle || "Collaborative product building"}
Long-term Goals: ${goals || "High-growth tech career"}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "You are CareerOS Discovery Engine, an expert university career advisor. Return 3 tailored career path recommendations ranked by compatibility score (70-98). Be concrete, encouraging, and practical for students.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                matchScore: { type: Type.INTEGER },
                summary: { type: Type.STRING },
                whyItFits: { type: Type.STRING },
                salaryRange: { type: Type.STRING },
                coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                firstSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ["id", "title", "matchScore", "summary", "whyItFits", "salaryRange", "coreSkills", "firstSteps"],
            },
          },
        },
      });

      const recommendations = safeParseJson(response.text, "Empty recommendation output from Gemini.");
      res.json({ recommendations });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 2. Personalized Career Roadmap Generator
  app.post("/api/ai/roadmap", async (req, res) => {
    const ai = requireAi(res);
    if (!ai) return;

    try {
      const targetRole = clampString(req.body?.targetRole, 200);
      const currentSkills = Array.isArray(req.body?.currentSkills)
        ? req.body.currentSkills.slice(0, 30).map((s: unknown) => clampString(s, 80)).join(", ")
        : "";
      const education = clampString(req.body?.education, 300);
      const weeks = Math.min(Math.max(Number(req.body?.weeks) || 6, 4), 10);

      if (!targetRole) {
        return res.status(400).json({ error: "Target career role is required." });
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Create a practical ${weeks}-week personalized career execution roadmap for a student targeting "${targetRole}".
Student Education: ${education || "Undergraduate"}
Existing Skills: ${currentSkills || "Foundational coding"}
Each week must have a clear focus area, a concrete deliverable, and 3 actionable tasks.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "You are CareerOS Roadmap Architect. Build concrete, week-by-week career execution plans that bridge a student's current skills to internship/entry-level readiness.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                week: { type: Type.INTEGER },
                title: { type: Type.STRING },
                focusArea: { type: Type.STRING },
                deliverable: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      label: { type: Type.STRING },
                    },
                    required: ["id", "label"],
                  },
                },
              },
              required: ["id", "week", "title", "focusArea", "deliverable", "tasks"],
            },
          },
        },
      });

      const milestones = safeParseJson(response.text, "Empty roadmap output from Gemini.");
      res.json({ milestones });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 3. AI Skill Gap Analyzer & Next Best Action
  app.post("/api/ai/skills-gap", async (req, res) => {
    const ai = requireAi(res);
    if (!ai) return;

    try {
      const targetRole = clampString(req.body?.targetRole, 200);
      const skills = Array.isArray(req.body?.skills) ? req.body.skills.slice(0, 30) : [];
      const completedProjects = Number(req.body?.completedProjects) || 0;
      const roadmapPercent = Number(req.body?.roadmapPercent) || 0;

      if (!targetRole) {
        return res.status(400).json({ error: "Target career role is required." });
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Perform an AI Skill Gap Analysis for a student targeting "${targetRole}".
Current Skills & Proficiency: ${JSON.stringify(skills)}
Completed Projects: ${completedProjects}
Roadmap Completion: ${roadmapPercent}%`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "You are CareerOS Skill Intelligence. Evaluate gaps honestly and provide specific missing skills with priority (High/Medium), rationale, estimated learning hours, plus one crisp Next Best Action.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              strongestAssets: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingSkills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    priority: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    estimatedHours: { type: Type.INTEGER },
                  },
                  required: ["skill", "priority", "reason", "estimatedHours"],
                },
              },
              nextBestAction: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                  estimatedTime: { type: Type.STRING },
                  module: { type: Type.STRING },
                },
                required: ["title", "rationale", "estimatedTime", "module"],
              },
            },
            required: ["summary", "strongestAssets", "missingSkills", "nextBestAction"],
          },
        },
      });

      const analysis = safeParseJson(response.text, "Empty skill gap analysis from Gemini.");
      res.json({ analysis });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 4. AI Project Idea Generator (Build & Showcase)
  app.post("/api/ai/projects", async (req, res) => {
    const ai = requireAi(res);
    if (!ai) return;

    try {
      const targetRole = clampString(req.body?.targetRole, 200);
      const difficulty = clampString(req.body?.difficulty, 50) || "Intermediate";
      const focusTopic = clampString(req.body?.focusTopic, 300);
      const currentSkills = Array.isArray(req.body?.currentSkills)
        ? req.body.currentSkills.slice(0, 20).map((s: unknown) => clampString(s, 60)).join(", ")
        : "";

      if (!targetRole) {
        return res.status(400).json({ error: "Target career role is required." });
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate 3 portfolio-worthy software/career projects for a student targeting "${targetRole}".
Difficulty: ${difficulty}
Focus Area: ${focusTopic || "Core role competencies"}
Student's Current Skills: ${currentSkills || "Programming fundamentals"}
Make each project realistic to build, impressive to technical recruiters, and measurable.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "You are CareerOS Project Architect. Design standout portfolio projects with clear technical stacks, deliverables, and resume impact statements.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                difficulty: { type: Type.STRING },
                estimatedTime: { type: Type.STRING },
                technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING },
                deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
                impactStatement: { type: Type.STRING },
              },
              required: [
                "id",
                "title",
                "difficulty",
                "estimatedTime",
                "technologies",
                "description",
                "deliverables",
                "impactStatement",
              ],
            },
          },
        },
      });

      const projects = safeParseJson(response.text, "Empty project ideas from Gemini.");
      res.json({ projects });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 5. AI Resume Builder Content Generator
  app.post("/api/ai/resume", async (req, res) => {
    const ai = requireAi(res);
    if (!ai) return;

    try {
      const targetRole = clampString(req.body?.targetRole, 200);
      const name = clampString(req.body?.name, 120);
      const education = clampString(req.body?.education, 300);
      const skills = Array.isArray(req.body?.skills) ? req.body.skills.slice(0, 30) : [];
      const projects = Array.isArray(req.body?.projects) ? req.body.projects.slice(0, 10) : [];
      const experienceNotes = clampString(req.body?.experienceNotes, 2000);

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate tailored, ATS-optimized resume content for ${name || "the student"} applying for "${targetRole || "Software / Tech"}".
Education: ${education}
Skills: ${JSON.stringify(skills)}
Completed Portfolio Projects: ${JSON.stringify(projects)}
Experience / Leadership Notes: ${experienceNotes || "Hackathon participant, university CS labs"}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "You are CareerOS Resume Strategist. Write crisp, action-verb-driven, quantified ATS-ready resume content without fluff or clichés.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              professionalSummary: { type: Type.STRING },
              projectBullets: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    projectTitle: { type: Type.STRING },
                    bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ["projectTitle", "bullets"],
                },
              },
              atsKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["headline", "professionalSummary", "projectBullets", "atsKeywords"],
          },
        },
      });

      const resumeContent = safeParseJson(response.text, "Empty resume output from Gemini.");
      res.json({ resumeContent });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 6. AI Interview Preparation Generator
  app.post("/api/ai/interview-prep", async (req, res) => {
    const ai = requireAi(res);
    if (!ai) return;

    try {
      const roleTitle = clampString(req.body?.roleTitle, 200);
      const company = clampString(req.body?.company, 150);
      const requiredSkills = Array.isArray(req.body?.requiredSkills)
        ? req.body.requiredSkills.slice(0, 15).join(", ")
        : "";
      const studentSkills = Array.isArray(req.body?.studentSkills)
        ? req.body.studentSkills.slice(0, 20).join(", ")
        : "";

      if (!roleTitle) {
        return res.status(400).json({ error: "Role title is required." });
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate 5 realistic interview questions (3 technical/role-specific, 2 behavioral/STAR) for "${roleTitle}" at "${company || "a leading tech company"}".
Required Role Skills: ${requiredSkills}
Candidate's Skills: ${studentSkills}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "You are CareerOS Interview Coach. Provide high-signal interview questions with practical answer frameworks and key points interviewers listen for.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                category: { type: Type.STRING },
                question: { type: Type.STRING },
                whyAsked: { type: Type.STRING },
                answerFramework: { type: Type.STRING },
                keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ["id", "category", "question", "whyAsked", "answerFramework", "keyPoints"],
            },
          },
        },
      });

      const questions = safeParseJson(response.text, "Empty interview prep output from Gemini.");
      res.json({ questions });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 7. Weekly Career Summary & Next Best Action
  app.post("/api/ai/insights", async (req, res) => {
    const ai = requireAi(res);
    if (!ai) return;

    try {
      const studentContext = req.body?.studentContext;
      if (!studentContext || typeof studentContext !== "object") {
        return res.status(400).json({ error: "Student context is required." });
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate a concise Weekly Career Progress Summary and Next Best Action based on this live student state:\n${JSON.stringify(
          studentContext
        ).slice(0, 5000)}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "You are CareerOS Executive Coach. Synthesize the student's real progress into a motivating, concrete weekly review and single highest-leverage next step.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              wins: { type: Type.ARRAY, items: { type: Type.STRING } },
              focusNextWeek: { type: Type.STRING },
              nextBestAction: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                  module: { type: Type.STRING },
                  estimatedTime: { type: Type.STRING },
                },
                required: ["title", "rationale", "module", "estimatedTime"],
              },
            },
            required: ["headline", "wins", "focusNextWeek", "nextBestAction"],
          },
        },
      });

      const insights = safeParseJson(response.text, "Empty insights output from Gemini.");
      res.json({ insights });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // 8. Context-Aware AI Career Agent
  app.post("/api/ai/agent", async (req, res) => {
    const ai = requireAi(res);
    if (!ai) return;

    try {
      const message = clampString(req.body?.message, 2500);
      const history = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
      const studentContext = req.body?.studentContext ?? {};

      if (!message) {
        return res.status(400).json({ error: "Please enter a question for the AI Career Agent." });
      }

      const formattedHistory = history
        .map((m: { role?: string; content?: string }) => {
          const roleLabel = m.role === "user" ? "Student" : "CareerOS Agent";
          return `${roleLabel}: ${clampString(m.content, 1200)}`;
        })
        .join("\n");

      const systemInstruction = `You are the CareerOS AI Career Agent — an elite, proactive career strategist for university students and early-career builders.
You have real-time visibility into the student's live CareerOS workspace:
${JSON.stringify(studentContext).slice(0, 6000)}

Guidelines:
- Reference the student's actual target role, skills, roadmap progress, portfolio projects, and bookmarked opportunities directly.
- Give concrete, step-by-step advice rather than generic platitudes.
- Keep responses crisp, structured with clear headings or bullet points, and actionable (around 120-260 words unless asked for deeper detail).
- Suggest which CareerOS module (Discover, Roadmap, Learn, Projects, Opportunities, Resume, Internships) they can act on next when relevant.`;

      const prompt = formattedHistory
        ? `Previous conversation:\n${formattedHistory}\n\nStudent's new message: ${message}`
        : message;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        throw new Error("Empty reply from Gemini AI Career Agent.");
      }

      res.json({ reply });
    } catch (err) {
      handleAiError(res, err);
    }
  });

  // Vite dev middleware or static dist serving
  const distDir = path.resolve(__dirname, "dist");
  if (process.env.NODE_ENV === "production" && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start CareerOS server:", err);
  process.exit(1);
});
