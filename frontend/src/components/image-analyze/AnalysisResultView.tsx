import type { AnalysisResult } from "../../types/analyze";

const percent = (value: number) => `${(value * 100).toFixed(1)} %`;

interface AnalysisResultViewProps {
  result: AnalysisResult;
}

export default function AnalysisResultView({
  result,
}: AnalysisResultViewProps) {
  return (
    <div className="space-y-6">
      {/* Winning class */}
      <div>
        <p className="text-3xl font-semibold tracking-tight">{result.label}</p>
        <p className="mt-1 text-sm text-slate-400">
          {percent(result.confidence)} confidence
        </p>
      </div>

      {/* All classes (step 2: replace with probability bars) */}
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-800 text-left text-slate-400">
            <th className="py-2 font-medium">Class</th>
            <th className="py-2 text-right font-medium">Probability</th>
          </tr>
        </thead>
        <tbody>
          {result.probabilities.map((p) => (
            <tr key={p.label} className="border-b border-slate-800/60">
              <td className="py-2">{p.label}</td>
              <td className="py-2 text-right tabular-nums">
                {percent(p.confidence)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Meta information */}
      <p className="text-xs text-slate-500">
        ⏱ {result.inference_ms.toFixed(0)} ms · {result.model} v
        {result.model_version}
      </p>
    </div>
  );
}
