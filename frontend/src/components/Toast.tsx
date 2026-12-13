interface Props {
  message: string;
  type?: "error" | "success";
  onDismiss: () => void;
}

export function Toast({ message, type = "error", onDismiss }: Props) {
  const bg = type === "error" ? "bg-vermilion text-white" : "bg-ink text-cream";
  return (
    <div
      role="alert"
      className={`fixed bottom-16 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-between rounded-xl border-2 border-ink px-4 py-3 font-mono text-xs sm:bottom-6 ${bg}`}
    >
      <span>{message}</span>
      <button type="button" onClick={onDismiss} className="ml-3 font-bold">
        ✕
      </button>
    </div>
  );
}
