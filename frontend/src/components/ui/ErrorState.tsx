"use client";

export function TableActionButton({
  label,
  onClick,
  tone = "neutral",
  disabled = false
}: {
  label: string;
  onClick: () => void;
  tone?: "neutral" | "success" | "danger";
  disabled?: boolean;
}) {
  const styles =
    tone === "success"
      ? "bg-green-100 text-green-700 hover:bg-green-200"
      : tone === "danger"
      ? "bg-red-100 text-red-700 hover:bg-red-200"
      : "bg-gray-100 text-gray-700 hover:bg-gray-200";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${styles} disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {label}
    </button>
  );
}
