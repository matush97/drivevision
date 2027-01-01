// Human-readable names for the model's technical class names.
// The backend keeps returning the technical names (stable API contract);
// the translation to UI text happens only here in the frontend.
const CLASS_LABELS: Record<string, { label: string; icon: string }> = {
  not_hold: { label: "No hands on the wheel", icon: "🚫" },
  one_hand_hold: { label: "One hand on the wheel", icon: "✋" },
  two_hand_hold: { label: "Both hands on the wheel", icon: "🙌" },
};

// Unknown class (e.g. a new model) -> "some_new_class" becomes "Some new class".
function humanize(name: string): string {
  const text = name.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function classLabel(name: string): string {
  return CLASS_LABELS[name]?.label ?? humanize(name);
}

export function classIcon(name: string): string {
  return CLASS_LABELS[name]?.icon ?? "🔹";
}
