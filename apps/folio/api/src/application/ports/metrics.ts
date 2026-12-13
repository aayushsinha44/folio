/** What people do in the app. Alerts in `infra/` use these names. */
export type MetricEvent = "signup" | "book_created" | "expense_added";

export interface Metrics {
  record(event: MetricEvent, count?: number): void;
}
