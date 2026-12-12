export type Part = { id: string; name: string; value: number; color: string };

type Props = { parts: Part[]; format: (value: number) => string };

/** One bar split into parts. Each part shows its name and value on hover, tap or focus. */
export function SplitBar({ parts, format }: Props) {
  return (
    <div className="relative flex h-5 gap-0.5">
      {parts
        .filter(({ value }) => value > 0)
        .map(({ id, name, value, color }) => (
          <div
            key={id}
            role="img"
            tabIndex={0}
            aria-label={`${name}: ${format(value)}`}
            className="group min-w-1 last:rounded-r hover:brightness-110 focus:outline-2 focus:outline-offset-2 focus:outline-brand"
            style={{ flexGrow: value, flexBasis: 0, backgroundColor: color }}
          >
            <div className="pointer-events-none absolute bottom-full left-0 z-10 mb-1 hidden rounded-lg bg-ink px-3 py-2 text-sm whitespace-nowrap text-canvas shadow-lg group-hover:block group-focus:block">
              <strong>{format(value)}</strong> {name}
            </div>
          </div>
        ))}
    </div>
  );
}
