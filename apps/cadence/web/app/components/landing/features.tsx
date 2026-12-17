import { Card } from "@foundry/ui";
import { CalendarClock, Share2, Upload } from "lucide-react";

const features = [
  {
    icon: <Upload />,
    title: "Upload once",
    text: "Add the video with its title, caption and tags. It waits safely until it is time.",
  },
  {
    icon: <CalendarClock />,
    title: "Pick a time",
    text: "Choose when it goes out, days or weeks ahead. Change your mind any time before then.",
  },
  {
    icon: <Share2 />,
    title: "Every channel",
    text: "One post goes to YouTube Shorts and Instagram Reels together. More channels can join later.",
  },
];

export function Features() {
  return (
    <section className="grid gap-4 sm:grid-cols-3">
      {features.map(({ icon, title, text }) => (
        <Card key={title}>
          <div className="space-y-3">
            <span className="inline-flex rounded-xl bg-brand-soft p-2.5 text-brand-ink [&>svg]:size-5">
              {icon}
            </span>
            <h2 className="font-semibold">{title}</h2>
            <p className="text-sm text-pretty text-muted">{text}</p>
          </div>
        </Card>
      ))}
    </section>
  );
}
