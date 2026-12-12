import type { ReactElement } from "react";
import { render } from "react-email";
import type { Email } from "../../application/ports/email-sender";

/** Turns a template into an email. The plain text is for apps that do not show HTML. */
export async function renderEmail(subject: string, template: ReactElement): Promise<Email> {
  const [html, text] = await Promise.all([render(template), render(template, { plainText: true })]);
  return { subject, html, text };
}
