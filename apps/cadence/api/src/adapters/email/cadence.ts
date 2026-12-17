import type { EmailApp } from "@foundry/email";

/** Cadence, as its emails show it. The colours are the brand ones in web/app/app.css. */
export const cadence = (url: string): EmailApp => ({
  name: "Cadence",
  url,
  brand: { brand: "#0f766e", brandInk: "#0f766e", nightBrandInk: "#5eead4" },
});
