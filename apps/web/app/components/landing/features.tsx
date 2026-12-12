import { BellRing, ChartColumn, Target, UsersRound } from "lucide-react";
import { Feature } from "./feature";
import { SampleAlert } from "./sample-alert";
import { SampleBudgets } from "./sample-budgets";
import { SamplePeople } from "./sample-people";
import { SampleReport } from "./sample-report";

export function Features() {
  return (
    <>
      <Feature
        icon={<ChartColumn />}
        title="Reports that show exactly where it went"
        text="Every expense adds to a clear report, so the small things that quietly add up are easy to spot."
        points={[
          "Each person's share of the total",
          "Spending by category and by tag, split by who paid",
          "Any week, month, quarter or year, with the exact numbers",
        ]}
        flip
      >
        <SampleReport />
      </Feature>
      <Feature
        icon={<Target />}
        title="Budgets for what matters to you"
        text="Set a limit for everything, or only for the part you want to watch. You always see what is left."
        points={[
          "For the whole book, a category, a person or a tag",
          "Colours move from green to red as you get closer",
          "Each expense shows how much of its budget was used",
        ]}
      >
        <SampleBudgets />
      </Feature>
      <Feature
        icon={<BellRing />}
        title="Alerts before it is too late"
        text="You do not have to keep checking. An email tells you when a budget reaches a level you chose."
        points={[
          "Pick your levels, such as 50%, 80%, 100% or your own",
          "One email in the morning, never the same alert twice in a period",
          "Each person can turn alerts on or off for themselves",
        ]}
        flip
      >
        <SampleAlert />
      </Feature>
      <Feature
        icon={<UsersRound />}
        title="Made for sharing"
        text="Keep a separate book for your home, a trip or a project, and bring in the people who are part of it."
        points={[
          "Invite people by email, or share a link",
          "Everyone in a book can add and edit expenses",
          "Record expenses for someone who does not use the app",
        ]}
      >
        <SamplePeople />
      </Feature>
    </>
  );
}
