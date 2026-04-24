export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return <div className="rounded-xl border bg-white p-4 text-sm text-gray-500">{label}</div>;
}
