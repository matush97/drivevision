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
    // Two columns on large screens (input | output), stacked on mobile
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Left card: input */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-black/20">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-400">
          Image
        </h2>

        <div className="relative mb-4 grid h-[28rem] place-items-center overflow-hidden rounded-xl border border-dashed border-slate-700 bg-slate-950 sm:h-[32rem]">
          {preview ? (
            <img
              src={preview}
              alt="Preview"
              className="absolute inset-0 size-full object-contain"
            />
          ) : (
            <p className="text-sm text-slate-500">No image selected</p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-wrap items-center gap-3"
        >
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              analyze.reset(); // clear the previous result and error
            }}
            className="min-w-0 flex-1 text-sm text-slate-400 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-800 file:px-4 file:py-2 file:text-sm file:font-medium file:text-slate-200 hover:file:bg-slate-700"
          />
          <button
            type="submit"
            disabled={!file || analyze.isPending}
            className="rounded-lg bg-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
          >
            {analyze.isPending ? "Analyzing…" : "Analyze"}
          </button>
        </form>
      </section>

      {/* Right card: output */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-black/20">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-400">
          Result
        </h2>

        {analyze.error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            Error: {analyze.error.message}
          </p>
        )}

        {analyze.isPending && (
          <p className="animate-pulse text-sm text-slate-400">
            Running the model…
          </p>
        )}

        {result && <AnalysisResultView result={result} />}

        {!result && !analyze.error && !analyze.isPending && (
          <p className="text-sm text-slate-500">
            Select an image and click <strong>Analyze</strong> to see the
            prediction.
          </p>
        )}
      </section>
    </div>
  );
}
