import React from "react";
import { AlertCircle, RefreshCw, Sparkles, X } from "lucide-react";
import { useCareerOS } from "../context/CareerOSContext";

interface AiFeedbackBannerProps {
  error: string | null;
  onDismiss?: () => void;
  onRetry?: () => void;
  isDemoOutput?: boolean;
}

export const AiFeedbackBanner: React.FC<AiFeedbackBannerProps> = ({
  error,
  onDismiss,
  onRetry,
  isDemoOutput,
}) => {
  const { state, setDemoMode } = useCareerOS();

  if (!error && !state.demoMode && !isDemoOutput) {
    return null;
  }

  return (
    <div className="space-y-3">
      {(state.demoMode || isDemoOutput) && !error && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-950 dark:text-indigo-100">
          <div className="flex items-center gap-3">
            <Sparkles className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span>
              <strong>Demo Mode Active</strong> · Showing clearly labelled sample AI outputs so you can explore the full workflow without a live API key.
            </span>
          </div>
          {state.demoMode && (
            <button
              type="button"
              onClick={() => setDemoMode(false)}
              className="whitespace-nowrap shrink-0 rounded-lg border border-indigo-500/30 bg-white/80 dark:bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
              Switch to Live Gemini AI
            </button>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3.5 text-sm text-rose-900 dark:text-rose-100"
        >
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <div className="space-y-1">
              <p className="font-semibold">AI Request Notice</p>
              <p className="text-xs leading-relaxed opacity-90">{error}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-rose-500/30 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-200 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            )}
            {!state.demoMode && (
              <button
                type="button"
                onClick={() => {
                  setDemoMode(true);
                  onDismiss?.();
                }}
                className="whitespace-nowrap shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 transition-colors"
              >
                Use Demo Mode
              </button>
            )}
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss error"
                className="rounded-lg p-1.5 text-rose-700 dark:text-rose-200 hover:bg-rose-500/20 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
