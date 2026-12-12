import { ArrowUpDown, CalendarRange, Coins, Smartphone, SunMoon, Tags } from "lucide-react";

const extras = [
  {
    Icon: CalendarRange,
    title: "Your own rhythm",
    text: "Look at a book by week, month, quarter or year, or as one whole, such as for a trip.",
  },
  {
    Icon: Tags,
    title: "Categories and tags",
    text: "Make your own as you type. Nothing to set up first.",
  },
  {
    Icon: ArrowUpDown,
    title: "Import and export",
    text: "Bring in expenses from a spreadsheet, and take yours with you whenever you like.",
  },
  {
    Icon: Smartphone,
    title: "On your home screen",
    text: "Install it on Android or iPhone, and add an expense in seconds.",
  },
  { Icon: Coins, title: "Rupees and dollars", text: "Each book has its own currency, INR or USD." },
  { Icon: SunMoon, title: "Light and dark", text: "Choose one, or let it follow your device." },
];

/** Smaller things that are good to know. */
export function Extras() {
  return (
    <section className="space-y-8 border-t border-line pt-14">
      <h2 className="text-2xl font-semibold tracking-tight">And the details are covered</h2>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {extras.map(({ Icon, title, text }) => (
          <div key={title} className="space-y-2">
            <Icon className="size-6 text-brand-ink" />
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-pretty text-muted">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
