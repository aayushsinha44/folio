import type { Email, EmailSender } from "../../application/ports/email-sender";

export class CloudflareEmailSender implements EmailSender {
  constructor(
    private binding: SendEmail,
    private address: string,
  ) {}

  async send(to: string, email: Email) {
    await this.binding.send({ to, from: { email: this.address, name: "Folio" }, ...email });
  }
}
