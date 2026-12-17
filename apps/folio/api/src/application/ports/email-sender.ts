import type { Email } from "@foundry/email";

export type { Email };

export interface EmailSender {
  send(to: string, email: Email): Promise<void>;
}
