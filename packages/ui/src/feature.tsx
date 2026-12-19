import { Check } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  icon: ReactNode;
  title: string;
  text: string;
  points: string[];
  /** Shows the example on the left on wide screens. */
  flip?: boolean;
  /** An example of the feature, with made-up numbers. */
  children: ReactNode;
};

/** One part of an app on its landing page: what it does, next to an example. */
export function Feature({ icon, title, text, points, flip = false, children }: Props) {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="space-y-5">
        <span className="inline-flex rounded-xl bg-brand-soft p-2.5 text-brand-ink [&>svg]:size-6">
          {icon}
        </span>
        <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h2>
        <p className="text-pretty text-muted">{text}</p>
        <ul className="space-y-2.5 text-sm">
          {points.map((point) => (
            <li key={point} className="flex gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-brand-ink" />
              {point}
            </li>
          ))}
        </ul>
      </div>
      <Example flip={flip}>{children}</Example>
    </section>
  );
}

/** An example on a landing page, said to be made up. It is for looking at: nothing in it can be pressed. */
export function Example({ flip = false, children }: { flip?: boolean; children: ReactNode }) {
  return (
    <div className={`min-w-0 space-y-3 ${flip ? "lg:order-first" : ""}`}>
      <div inert>{children}</div>
      <p className="text-center text-xs text-muted">A made-up example</p>
    </div>
  );
}
