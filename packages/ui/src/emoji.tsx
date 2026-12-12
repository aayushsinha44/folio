/** Decoration only, so screen readers skip it. `wave` makes it move once when it appears. */
export const Emoji = ({ children, wave = false }: { children: string; wave?: boolean }) => (
  <span aria-hidden className={`inline-block ${wave ? "origin-[70%_70%] motion-safe:animate-wave" : ""}`}>
    {children}
  </span>
);
