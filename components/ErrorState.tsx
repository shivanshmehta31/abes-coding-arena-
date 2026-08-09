export default function ErrorState({ message }: { message: string }) {
  return (
    <div className="card flex flex-col items-center gap-2 p-8 text-center">
      <span className="text-3xl">⚠️</span>
      <p className="font-medium text-foreground">{message}</p>
      <p className="text-sm text-muted">Try again later.</p>
    </div>
  );
}
