import type { ComponentProps } from "react";

const variants = {
  primary: "bg-emerald-700 text-white hover:bg-emerald-800",
  secondary: "border border-stone-300 bg-white text-stone-900 hover:bg-stone-100",
};

type Variant = keyof typeof variants;

/** Shared with links that should look like a button. */
export const buttonClass = (variant: Variant = "primary") =>
  `inline-block rounded-lg px-4 py-2 text-center font-medium disabled:opacity-50 ${variants[variant]}`;

export function Button({ variant, ...props }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={buttonClass(variant)} {...props} />;
}
