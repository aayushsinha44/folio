/**
 * A channel's post to publish, or Instagram's processing to check again. `checks` counts the checks so far,
 * so that a video Instagram never finishes fails instead of being checked forever.
 */
export type PublishMessage = { kind: "publish"; targetId: string } | { kind: "check"; targetId: string; checks: number };

/** Where work goes to be done at once, or after a delay. */
export interface PublishQueue {
  send(message: PublishMessage, delaySeconds?: number): Promise<void>;
}
