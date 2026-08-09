import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | ABES Coding Arena",
  description: "What ABES Coding Arena is, and how it stays updated automatically every day.",
};

const FAQS = [
  {
    q: "What is ABES Coding Arena?",
    a: "A daily dashboard that surfaces LeetCode's Problem of the Day, upcoming LeetCode and CodeChef contests, and post-contest editorial explanations — so students always know what to solve next.",
  },
  {
    q: "Do I need to sign up?",
    a: "No. There are no accounts, no logins, and no stored student profiles. Everything on the site is public, daily information that refreshes automatically.",
  },
  {
    q: "How is the content kept up to date?",
    a: "A scheduled job refreshes the site's content once a day, replacing yesterday's problem and contest data with today's. There's no permanent historical archive — only today, upcoming, and the latest completed contest.",
  },
  {
    q: "When do contest solutions appear?",
    a: "Never before a contest ends. The server checks the real contest end time on every request and only releases editorial content once that time has passed.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold sm:text-4xl">About ABES Coding Arena</h1>
      <p className="mt-4 text-base leading-relaxed text-muted">
        ABES Coding Arena is a lightweight, database-free dashboard built to help students build a daily
        competitive-programming habit. It surfaces today&apos;s LeetCode problem, upcoming LeetCode and CodeChef
        contests with live IST countdowns, and editorial-style solutions once a contest has finished.
      </p>

      <div className="mt-10 space-y-6">
        {FAQS.map((item) => (
          <div key={item.q} className="card p-6">
            <h2 className="font-semibold">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-dashed border-border p-6 text-sm text-muted">
        <p className="font-semibold text-foreground">Disclaimer</p>
        <p className="mt-2">
          This platform is an independent student-support portal and is not affiliated with LeetCode or CodeChef.
          All problems and contests link back to their original platform.
        </p>
      </div>
    </div>
  );
}
