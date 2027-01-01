import { useModel } from "../../hooks/useModel";

export default function ModelInfoCard() {
  const { data, isPending, isError, error } = useModel();

  if (isPending) {
    return <div className="h-8 w-56 animate-pulse rounded-full bg-slate-800" />;
  }

  if (isError) {
    return (
      <div className="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
        Model unavailable: {error.message}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-300">
        <span className="size-1.5 rounded-full bg-emerald-400" />
        {data.name} v{data.version}
      </span>
      <span className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-slate-300">
        {data.task}
      </span>
      <span
        className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-slate-300"
        title={data.classes.join(", ")}
      >
        {data.classes.length} classes
      </span>
    </div>
  );
}
