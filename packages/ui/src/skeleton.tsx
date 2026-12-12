/** A grey block where text or a picture will appear. `className` sets its size. */
export const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse rounded-md bg-line ${className}`} />
);
