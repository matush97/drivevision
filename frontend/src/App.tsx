import ImageAnalyzer from "./components/image-analyze/ImageAnalyzer";
import ModelInfoCard from "./components/model-info/ModelInfoCard";

export default function App() {
  return (
    <div className="min-h-screen">
      {/* Header: app name on the left, loaded model on the right */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-indigo-500/15 text-xl">
              🚗
            </span>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                DriveVision
              </h1>
              <p className="text-xs text-slate-400">
                Driver behaviour analysis from images
              </p>
            </div>
          </div>

          <ModelInfoCard />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <ImageAnalyzer />
      </main>
    </div>
  );
}
