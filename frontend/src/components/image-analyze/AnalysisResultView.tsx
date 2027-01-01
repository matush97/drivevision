import type { AnalysisResult } from "../../types/analyze";

const percent = (value: number) => `${(value * 100).toFixed(1)} %`;

interface AnalysisResultViewProps {
  result: AnalysisResult;
}

export default function AnalysisResultView({
  result,
}: AnalysisResultViewProps) {
  return (
    <section>
      <h2>
        Result: <code>{result.label}</code> ({percent(result.confidence)})
      </h2>
      <p>
        Model: <code>{result.model}</code> v{result.model_version} · prediction{" "}
        {result.inference_ms.toFixed(0)} ms
      </p>
      <table>
        <thead>
          <tr>
            <th>Class</th>
            <th>Probability</th>
          </tr>
        </thead>
        <tbody>
          {result.probabilities.map((p) => (
            <tr key={p.label}>
              <td>{p.label}</td>
              <td>{percent(p.confidence)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
