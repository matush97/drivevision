import { useModel } from "../../hooks/useModel";

export default function ModelInfoCard() {
  const { data, isPending, isError, error } = useModel();

  if (isPending) return <p>Loading…</p>;
  if (isError) return <p className="error">Error: {error.message}</p>;

  return (
    <>
      <div>name: {data.name}</div>
      <div>version: {data.version}</div>
      <div>task: {data.task}</div>
      <div>classes:</div>
      <ul>
        {data.classes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}
