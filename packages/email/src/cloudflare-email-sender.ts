import type { Email } from "./email";

type Binding = { send(message: { to: string; from: { email: string; name: string } } & Email): Promise<unknown> };

/** Sends with Cloudflare Email Service, from `address`, under the app's name. */
export class CloudflareEmailSender {
  constructor(
    private binding: Binding,
    private address: string,
    private name: string,
  ) {}

  async send(to: string, email: Email) {
    await this.binding.send({ to, from: { email: this.address, name: this.name }, ...email });
  }
}
