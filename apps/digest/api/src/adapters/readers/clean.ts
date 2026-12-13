import { load } from "cheerio/slim";

const SUMMARY_LENGTH = 300;

/** Plain text from text that may hold HTML, which feeds often put in titles and summaries. */
export const plainText = (html: string) => load(html).text().replace(/\s+/g, " ").trim();

export function toSummary(html = "") {
  const text = plainText(html);
  return text.length > SUMMARY_LENGTH ? `${text.slice(0, SUMMARY_LENGTH).trimEnd()}…` : text || null;
}

export function toDate(value = "") {
  const date = new Date(value.trim());
  return Number.isNaN(date.getTime()) ? null : date;
}
