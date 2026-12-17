import { Card } from "@foundry/ui";
import { CalendarDays, CalendarClock, ListChecks, ShieldCheck, Smartphone, Sparkles, Upload } from "lucide-react";
import type { ReactNode } from "react";
import { PlatformLogo } from "../platforms/platform-logo";

const features: { icon: ReactNode; title: string; text: string }[] = [
  {
    icon: <Upload />,
    title: "Upload once",
    text: "The video uploads while you write its title, description and tags. Take the thumbnail from any frame, or upload an image.",
  },
  {
    icon: (
      <span className="flex gap-1">
        <PlatformLogo platform="youtube" className="size-5" />
        <PlatformLogo platform="instagram" className="size-5" />
      </span>
    ),
    title: "Every channel you link",
    text: "YouTube channels and professional Instagram accounts, as many as you like. Each has its own settings: visibility, category, caption, feed.",
  },
  {
    icon: <CalendarClock />,
    title: "Now, or right on time",
    text: "Post now and it goes out within a minute. Or pick a time, in your own timezone, and it goes out at that time.",
  },
  {
    icon: <CalendarDays />,
    title: "A calendar of it all",
    text: "See what went out and what is going out, a month at a time. Tap a day for its posts.",
  },
  {
    icon: <Smartphone />,
    title: "Shorts that are Shorts",
    text: "Checks that a video is upright and up to 3 minutes before posting it as a Short, and asks YouTube for one.",
  },
  {
    icon: <Sparkles />,
    title: "Honest labels",
    text: "Asks every time whether AI made or changed the video, and whether it is made for kids, and tells each platform.",
  },
  {
    icon: <ListChecks />,
    title: "Know what happened",
    text: "Each channel shows its status and the link to the live post. A failure says why, in plain words, with Try again.",
  },
  {
    icon: <ShieldCheck />,
    title: "Light and private",
    text: "Videos are deleted from storage once they are out everywhere. Access to your channels is encrypted, and the code is public.",
  },
];

export function Features() {
  return (
    <section className="space-y-6">
      <h2 className="text-center text-2xl font-semibold tracking-tight text-balance sm:text-3xl">Everything a short video needs</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon, title, text }) => (
          <Card key={title}>
            <div className="space-y-3">
              <span className="inline-flex rounded-xl bg-brand-soft p-2.5 text-brand-ink [&>svg]:size-5">{icon}</span>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-pretty text-muted">{text}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
