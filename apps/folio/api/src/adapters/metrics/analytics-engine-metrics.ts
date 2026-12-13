import type { MetricEvent, Metrics } from "../../application/ports/metrics";

/** Columns: blob1 is the event and double1 how many. Alerts in `infra/` read them by position. */
export class AnalyticsEngineMetrics implements Metrics {
  constructor(private events: AnalyticsEngineDataset) {}

  record(event: MetricEvent, count = 1) {
    this.events.writeDataPoint({ indexes: [event], blobs: [event], doubles: [count] });
  }
}
