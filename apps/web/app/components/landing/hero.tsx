import { buttonClass } from "@folio/ui";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { APP_NAME } from "../../lib/app-name";
import { SampleReport } from "./sample-report";

export function Hero() {
  return (
    <section className="grid items-center gap-12 lg:grid-cols-2">
      <div className="space-y-6">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Know where your money goes
        </h1>
        <p className="max-w-lg text-lg text-pretty text-muted">
          {APP_NAME} helps you track what you spend, understand it, and make better decisions about what
          comes next.
        </p>
        <Link to="/sign-up" className={buttonClass()}>
          Get started
          <ArrowRight className="size-4" />
        </Link>
      </div>
      <SampleReport />
    </section>
  );
}
