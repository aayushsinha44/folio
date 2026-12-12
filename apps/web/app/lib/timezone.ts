import { createContext } from "react-router";

/** The visitor's timezone, worked out by Cloudflare from where they connect. */
export const timezoneContext = createContext("UTC");

/** Today's date there, as YYYY-MM-DD. In the browser, the timezone can be left out. */
export const todayIn = (timeZone?: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
