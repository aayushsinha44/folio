export const currencies = ["INR", "USD"] as const;

export type Currency = (typeof currencies)[number];
