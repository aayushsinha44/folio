import { EmailLayout, Paragraph, renderEmail } from "@foundry/email";
import type { InviteContent } from "../../application/ports/email-content";
import { folio } from "./folio";

type Props = InviteContent & { appUrl: string };

const headlineOf = ({ inviter, bookName }: Props) => `${inviter} invited you to ${bookName}`;

export default function Invite(props: Props) {
  const { appUrl, inviter, bookName, name, token } = props;

  return (
    <EmailLayout
      app={folio(appUrl)}
      title={headlineOf(props)}
      preview="Join to see and add expenses together."
      action={{ label: "Join the book", url: `${appUrl}/join/${token}` }}
      footer={`You get this because ${inviter} entered your address in Folio. If you do not know them, you can ignore it.`}
    >
      <Paragraph>
        Hi {name}, {inviter} uses Folio to track expenses in {bookName}, and wants you to join.
      </Paragraph>
      <Paragraph>
        You will both see what is spent and where it goes. The link works once, so please do not
        share it.
      </Paragraph>
    </EmailLayout>
  );
}

export const inviteEmail = (props: Props) => renderEmail(headlineOf(props), <Invite {...props} />);

/** For `moon run folio-api:email-preview`. */
Invite.PreviewProps = {
  appUrl: "https://folio.aayushsinha.me",
  inviter: "Asha Sharma",
  bookName: "Home",
  name: "Ravi",
  token: "token",
} satisfies Props;
