import { buttonClass, Example } from "@foundry/ui";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { APP_NAME } from "../../lib/app-name";
import { SampleExpenses } from "./sample-expenses";

export function Hero() {
  return (
    <section className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <div className="space-y-6">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Track spending together, and stay on budget
        </h1>
        <p className="max-w-lg text-lg text-pretty text-muted">
          {APP_NAME} keeps the expenses of your home, trip or team in one place. See who paid and where
          it went, set budgets, and get an email before you overspend. Use it here, or
          from the AI tool you like.
        </p>
        <SignUpLink />
      </div>
      <Example>
        <SampleExpenses />
      </Example>
    </section>
  );
}

export function SignUpLink() {
  return (
    <Link to="/sign-up" className={buttonClass()}>
      Get started
      <ArrowRight className="size-4" />
    </Link>
  );
}
