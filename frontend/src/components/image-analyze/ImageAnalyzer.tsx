import { useEffect, useState, type FormEvent } from "react";
import { useAnalyze } from "../../hooks/useAnalyze";
import AnalysisResultView from "./AnalysisResultView";

export default function ImageAnalyzer() {
  // UI state: stays in useState
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Request state (data, error, isPending): managed by TanStack Query
  const analyze = useAnalyze();
  const result = analyze.data;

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

  return (
    <>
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
          {analyze.isPending ? "Analyzing…" : "Analyze"}
        </button>
      </form>

      {analyze.error && <p className="error">Error: {analyze.error.message}</p>}

      {result && <AnalysisResultView result={result} />}

      {preview && <img src={preview} alt="Preview" className="preview" />}
    </>
  );
}
