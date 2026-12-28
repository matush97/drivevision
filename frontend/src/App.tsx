import { useEffect, useState, type FormEvent } from "react";
import { analyzeImage, type AnalysisResult } from "./api.ts";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      setResult(await analyzeImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <h1>DriveVision</h1>

      <form onSubmit={handleSubmit} className="upload-form">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setResult(null);
            setError(null);
          }}
        />
        <button type="submit" disabled={!file || loading}>
          {loading ? "Analyzujem…" : "Analyzovať"}
        </button>
      </form>

      {preview && <img src={preview} alt="Náhľad" className="preview" />}

      {error && <p className="error">Chyba: {error}</p>}

      {result && (
        <section>
          <h2>
            Výsledok {result.mock && <small>(mock)</small>}
          </h2>
          <p>
            Model: <code>{result.model}</code>
          </p>
          <table>
            <thead>
              <tr>
                <th>Objekt</th>
                <th>Istota</th>
                <th>Box (x, y, š, v)</th>
              </tr>
            </thead>
            <tbody>
              {result.detections.map((d, i) => (
                <tr key={i}>
                  <td>{d.label}</td>
                  <td>{(d.confidence * 100).toFixed(1)} %</td>
                  <td>
                    {d.bbox.x}, {d.bbox.y}, {d.bbox.width}, {d.bbox.height}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
