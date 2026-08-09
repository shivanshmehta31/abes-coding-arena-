"use client";

import { useClientValue } from "@/lib/useClientValue";

function greetingFor(hour: number): string {
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function getIstHour(): number {
  return Number(
    new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", hour12: false }).format(
      new Date()
    )
  );
}

export default function GreetingBanner() {
  const istHour = useClientValue(getIstHour);

  if (istHour === null) return null;
  const greeting = greetingFor(istHour);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <p className="text-sm font-medium text-muted">{greeting} 👋</p>
    </div>
  );
}
