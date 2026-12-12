import { buttonClass } from "@expense/ui";
import { Link } from "react-router";

export function Hero() {
  return (
    <section className="max-w-2xl space-y-6">
      <h1 className="text-4xl font-semibold text-balance sm:text-5xl">Know where your money goes</h1>
      <p className="text-lg text-stone-600">
        Expenses helps you track what you spend, understand it, and make better decisions about what
        comes next.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link to="/sign-up" className={buttonClass()}>
          Get started
        </Link>
        <Link to="/sign-in" className={buttonClass("secondary")}>
          Sign in
        </Link>
      </div>
    </section>
  );
}
