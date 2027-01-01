import { classIcon, classLabel } from "../../constants/classLabels";
import type { AnalysisResult } from "../../types/analyze";

const percent = (value: number) => `${(value * 100).toFixed(1)} %`;

// Confidence level of the winning class -> colour of its badge.
// Thresholds are a UI choice, not a property of the model (softmax is not calibrated).
function confidenceLevel(confidence: number) {
  if (confidence >= 0.8)
    return {
      text: "High confidence",
      className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    };
  if (confidence >= 0.5)
    return {
      text: "Medium confidence",
      className: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    };
  return {
    text: "Low confidence",
    className: "border-red-500/30 bg-red-500/10 text-red-300",
  };
}

interface AnalysisResultViewProps {
  result: AnalysisResult;
}

export default function AnalysisResultView({
  result,
}: AnalysisResultViewProps) {
  const level = confidenceLevel(result.confidence);

  return (
    <div className="space-y-6">
      {/* Winning class */}
      <div className="flex items-start gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-indigo-500/15 text-3xl">
          {classIcon(result.label)}
        </span>
        <div>
          <p className="text-2xl font-semibold tracking-tight">
            {classLabel(result.label)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-3xl font-bold tabular-nums">
              {percent(result.confidence)}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs ${level.className}`}
            >
              {level.text}
            </span>
          </div>
        </div>
      </div>

      {/* Probability bars for all classes (already sorted by the backend) */}
      <ul className="space-y-4">
        {result.probabilities.map((p) => {
          const isWinner = p.label === result.label;
          return (
            <li key={p.label}>
              <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
                <span className={isWinner ? "font-medium" : "text-slate-400"}>
                  {classIcon(p.label)} {classLabel(p.label)}
                  <code className="ml-2 text-xs text-slate-500">{p.label}</code>
                </span>
                <span
                  className={`tabular-nums ${isWinner ? "font-semibold" : "text-slate-400"}`}
                >
                  {percent(p.confidence)}
                </span>
              </div>
              {/* Track (full width) + fill (width = probability) */}
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-out ${
                    isWinner ? "bg-indigo-500" : "bg-slate-600"
                  }`}
                  style={{ width: `${p.confidence * 100}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      {/* Meta information */}
      <p className="border-t border-slate-800 pt-4 text-xs text-slate-500">
        ⏱ {result.inference_ms.toFixed(0)} ms · {result.model} v
        {result.model_version}
      </p>
    </div>
  );
}
