import { useEffect, useState, type FormEvent } from "react";
import { useAnalyze } from "./hooks/useAnalyze.ts";

const percent = (value: number) => `${(value * 100).toFixed(1)} %`;

export default function App() {
  // UI state: stays in useState
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Request state (data, error, isPending): managed by TanStack Query
  const analyze = useAnalyze();

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    analyze.mutate(file);
  }

  const result = analyze.data;

  return (
    <main className="container">
      <h1>DriveVision</h1>

      <form onSubmit={handleSubmit} className="upload-form">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            analyze.reset(); // clear the previous result and error
          }}
        />
        <button type="submit" disabled={!file || analyze.isPending}>
          {analyze.isPending ? "Analyzujem…" : "Analyzovať"}
        </button>
      </form>

      {analyze.error && <p className="error">Chyba: {analyze.error.message}</p>}

      {result && (
        <section>
          <h2>
            Výsledok: <code>{result.label}</code> ({percent(result.confidence)})
          </h2>
          <p>
            Model: <code>{result.model}</code> v{result.model_version} · predikcia{" "}
            {result.inference_ms.toFixed(0)} ms
          </p>
          <table>
            <thead>
              <tr>
                <th>Trieda</th>
                <th>Pravdepodobnosť</th>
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
      )}

      {preview && <img src={preview} alt="Náhľad" className="preview" />}
    </main>
  );
}
