export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, var(--accent-from), transparent 40%), radial-gradient(circle at 80% 30%, var(--accent-to), transparent 40%)",
        }}
      />
      <div className="relative mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 sm:py-28">
        <p className="animate-fade-in text-sm font-semibold uppercase tracking-widest text-accent">
          Daily Problems. Contest Alerts. Smart Solutions.
        </p>
        <h1 className="animate-fade-in mt-4 text-4xl font-bold tracking-tight text-balance sm:text-5xl md:text-6xl">
          Code Every Day. Compete Every Week.
          <br />
          <span className="gradient-text">Get Better Every Time.</span>
        </h1>
        <p className="animate-fade-in mx-auto mt-6 max-w-2xl text-base text-muted sm:text-lg">
          Stay updated with LeetCode and CodeChef problems, contests, solutions, and coding challenges —
          automatically.
        </p>
        <div className="animate-fade-in mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="#today-challenge"
            className="gradient-bg w-full rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-transform hover:scale-[1.02] sm:w-auto"
          >
            Today&apos;s Challenge
          </a>
          <a
            href="#upcoming-contests"
            className="w-full rounded-xl border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2 sm:w-auto"
          >
            Upcoming Contests
          </a>
        </div>
      </div>
    </section>
  );
}
