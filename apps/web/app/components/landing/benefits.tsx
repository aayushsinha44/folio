const benefits = [
  {
    title: "Track what you have spent",
    text: "Keep every expense in one place, so nothing gets forgotten by the end of the month.",
  },
  {
    title: "See where it goes",
    text: "Get a clear picture of your spending, including the small things that quietly add up.",
  },
  {
    title: "Decide with confidence",
    text: "Know what to cut, what to keep and what you can afford, based on your own numbers.",
  },
];

export function Benefits() {
  return (
    <section className="grid gap-8 border-t border-stone-200 pt-10 sm:grid-cols-3">
      {benefits.map(({ title, text }) => (
        <div key={title} className="space-y-2">
          <h2 className="font-semibold">{title}</h2>
          <p className="text-stone-600">{text}</p>
        </div>
      ))}
    </section>
  );
}
