import React, { useEffect, useRef, useState } from "react";
import { Loader2, MessageSquareCode, Send, Trash2 } from "lucide-react";
import { useCareerOS } from "../context/CareerOSContext";
import { AiFeedbackBanner } from "../components/AiFeedbackBanner";
import { askCareerAgent, createChatMessage } from "../services/aiClient";

const STARTER_PROMPTS = [
  "What is my highest-leverage step this week to raise my Career Readiness above 85%?",
  "Review my current skill gaps and recommend what to build before internship interviews.",
  "How should I frame my portfolio projects when talking to technical recruiters?",
  "Am I ready for my target internship track, or should I adjust my roadmap?",
];

export const AgentModule: React.FC = () => {
  const {
    state,
    readinessScore,
    roadmapCompletion,
    completedProjectsCount,
    appendChatMessage,
    clearChat,
    getStudentSnapshot,
  } = useCareerOS();

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.chatMessages.length, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg = createChatMessage("user", trimmed);
    appendChatMessage(userMsg);
    setInput("");
    setLoading(true);

    try {
      const history = state.chatMessages.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const { reply, fromDemo } = await askCareerAgent(
        {
          message: trimmed,
          history,
          studentContext: getStudentSnapshot(),
        },
        state.demoMode
      );
      appendChatMessage(createChatMessage("assistant", reply, fromDemo));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to contact AI Career Agent.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="space-y-6">
      <AiFeedbackBanner error={error} onDismiss={() => setError(null)} />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Live Context Sidebar Card */}
        <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
            <MessageSquareCode className="h-4 w-4" />
            <span>08. AI Career Agent</span>
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Live Workspace Context
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Every response is grounded in your active profile, skill levels, roadmap milestones, portfolio builds, and internship pipeline.
          </p>

          <dl className="divide-y divide-slate-100 border-t border-slate-100 text-xs dark:divide-slate-800 dark:border-slate-800">
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Student</dt>
              <dd className="font-medium text-slate-900 dark:text-white">{state.profile.name}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Target Track</dt>
              <dd className="font-medium text-indigo-600 dark:text-indigo-300">{state.profile.targetRole}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Readiness Score</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {readinessScore}%
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Roadmap Progress</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {roadmapCompletion}%
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Projects Completed</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {completedProjectsCount}
              </dd>
            </div>
          </dl>

          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Quick Questions</p>
            <div className="space-y-2">
              {STARTER_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  disabled={loading}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-left text-xs text-slate-700 hover:border-indigo-500 hover:bg-indigo-50/40 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Chat Thread */}
        <section className="flex h-[620px] flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B132B] lg:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                CareerOS Strategist Chat
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Powered by Gemini AI · Tuned to {state.profile.targetRole}
              </p>
            </div>
            <button
              type="button"
              onClick={clearChat}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Chat
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-6">
            {state.chatMessages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    }`}
                  >
                    {msg.isDemo && (
                      <p className="mb-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                        Sample Demo Response
                      </p>
                    )}
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                  Analyzing your workspace and drafting strategy...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-slate-200 p-4 dark:border-slate-800">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask about your ${state.profile.targetRole} roadmap, resume, or next project...`}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all"
              >
                <Send className="h-4 w-4" />
                Send
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
