import { Emoji, EmptyState } from "@foundry/ui";
import { CalendarClock } from "lucide-react";
import { titleOf } from "../../lib/app-name";
import { useUser } from "../../lib/user";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => titleOf("Your posts");

export default function Home() {
  const [firstName] = useUser().name.split(" ");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Hi {firstName} <Emoji wave>👋</Emoji>
        </h1>
        <p className="text-muted">Your scheduled posts will show up here.</p>
      </div>
      <EmptyState
        icon={<CalendarClock />}
        title="Nothing scheduled yet"
        text="Connecting YouTube and Instagram, and scheduling posts, are on the way."
      />
    </div>
  );
}
