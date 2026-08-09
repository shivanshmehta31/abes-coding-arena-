const IST_TIME_ZONE = "Asia/Kolkata";

export function formatIST(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(iso))
    .replace(",", "");
}

export function formatISTDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIME_ZONE,
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(new Date(iso));
}

export function formatISTTime(iso: string): string {
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: IST_TIME_ZONE,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso)) + " IST"
  );
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? "s" : ""}`);
  if (mins > 0) parts.push(`${mins} minute${mins !== 1 ? "s" : ""}`);
  return parts.length > 0 ? parts.join(" ") : "0 minutes";
}

export type ContestPhase = "upcoming" | "live" | "completed";

export function getContestPhase(startTime: string, endTime: string, now: Date = new Date()): ContestPhase {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  const t = now.getTime();
  if (t < start) return "upcoming";
  if (t <= end) return "live";
  return "completed";
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

export function getCountdown(targetIso: string, now: Date = new Date()): CountdownParts {
  const diff = Math.max(0, new Date(targetIso).getTime() - now.getTime());
  const seconds = Math.floor(diff / 1000) % 60;
  const minutes = Math.floor(diff / (1000 * 60)) % 60;
  const hours = Math.floor(diff / (1000 * 60 * 60)) % 24;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  return { days, hours, minutes, seconds, totalMs: diff };
}

export function pad(n: number): string {
  return n.toString().padStart(2, "0");
}
