export type Email = { subject: string; html: string; text: string };

export interface EmailSender {
  send(to: string, email: Email): Promise<void>;
}
