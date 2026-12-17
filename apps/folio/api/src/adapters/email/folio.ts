import type { EmailApp } from "@foundry/email";

/** Folio, as its emails show it. The colours are the brand ones in packages/ui/src/theme.css. */
export const folio = (url: string): EmailApp => ({
  name: "Folio",
  url,
  brand: { brand: "#4f46e5", brandInk: "#4338ca", nightBrandInk: "#a5b4fc" },
});
