const REASONS = [
  { icon: "🔥", title: "Build Consistency", desc: "A daily habit compounds — solving one problem a day builds momentum that cramming never can." },
  { icon: "🧠", title: "Improve Problem Solving", desc: "Competitive programming trains you to break down unfamiliar problems into known patterns." },
  { icon: "💻", title: "Strengthen DSA", desc: "Every contest and daily challenge reinforces the data structures and algorithms interviews test for." },
  { icon: "🏆", title: "Prepare for Coding Contests", desc: "Regular contest practice builds speed, accuracy, and composure under a ticking clock." },
  { icon: "🚀", title: "Improve Placement Readiness", desc: "Strong DSA fundamentals are the single biggest lever for clearing technical interview rounds." },
];

export default function WhyCPSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h2 className="text-2xl font-bold sm:text-3xl">Why Code Every Day?</h2>
      <p className="mt-1 text-sm text-muted">A few reasons students stick with competitive programming.</p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {REASONS.map((reason) => (
          <div key={reason.title} className="card p-6">
            <span className="text-2xl">{reason.icon}</span>
            <h3 className="mt-3 font-semibold">{reason.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{reason.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
