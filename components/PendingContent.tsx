export default function PendingContent({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-surface-2 p-5">
      <span className="text-2xl">🧪</span>
      <p className="text-sm font-medium text-muted">{message}</p>
    </div>
  );
}
