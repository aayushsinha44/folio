import { ChartColumn, Lightbulb, ReceiptText } from "lucide-react";

const benefits = [
  {
    Icon: ReceiptText,
    title: "Track what you have spent",
    text: "Keep every expense in one place, so nothing gets forgotten by the end of the month.",
  },
  {
    Icon: ChartColumn,
    title: "See where it goes",
    text: "Get a clear picture of your spending, including the small things that quietly add up.",
  },
  {
    Icon: Lightbulb,
    title: "Decide with confidence",
    text: "Know what to cut, what to keep and what you can afford, based on your own numbers.",
  },
];

export function Benefits() {
  return (
    <section className="grid gap-8 border-t border-line pt-12 sm:grid-cols-3">
      {benefits.map(({ Icon, title, text }) => (
        <div key={title} className="space-y-2">
          <Icon className="size-6 text-brand-ink" />
          <h2 className="font-semibold">{title}</h2>
          <p className="text-sm text-muted">{text}</p>
        </div>
      ))}
    </section>
  );
}
