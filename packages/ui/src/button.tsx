import type { ComponentProps } from "react";

const variants = {
  primary: "bg-brand text-white shadow-sm hover:bg-brand-strong",
  secondary: "border border-line-strong bg-surface text-ink shadow-sm hover:bg-subtle",
  danger: "bg-danger text-white shadow-sm hover:bg-danger-strong",
  dangerOutline: "border border-line-strong bg-surface text-danger-ink shadow-sm hover:bg-danger-soft",
  quiet: "text-muted hover:bg-subtle hover:text-ink",
};

const sizes = {
  small: "h-8 px-3 text-sm",
  medium: "h-10 px-4 text-sm",
  icon: "size-8 shrink-0",
};

type Look = { variant?: keyof typeof variants; size?: keyof typeof sizes };

/** Shared with links that should look like a button. */
export const buttonClass = ({ variant = "primary", size = "medium" }: Look = {}) =>
  `inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-default disabled:opacity-50 ${variants[variant]} ${sizes[size]}`;

export function Button({ variant, size, ...props }: ComponentProps<"button"> & Look) {
  return <button className={buttonClass({ variant, size })} {...props} />;
}
