import { EmailLayout, Paragraph, renderEmail } from "@foundry/email";
import type { WelcomeContent } from "../../application/ports/email-content";
import { folio } from "./folio";

type Props = WelcomeContent & { appUrl: string };

const about = "Folio helps you track what you spend, see where it goes, and make better decisions.";

/**
 * Until the address is confirmed, anyone could have typed it. So the name they chose is left out, or
 * it could be used to send a stranger a message.
 */
export default function Welcome({ appUrl, name, confirmUrl }: Props) {
  return (
    <EmailLayout
      app={folio(appUrl)}
      title={confirmUrl ? "Welcome to Folio 👋" : `Welcome to Folio, ${name} 👋`}
      preview={about}
      action={
        confirmUrl
          ? { label: "Confirm your email", url: confirmUrl }
          : { label: "Create your first book", url: `${appUrl}/home` }
      }
      footer="You get this because this address was used to create a Folio account."
    >
      <Paragraph>{about}</Paragraph>
      <Paragraph>
        Start by creating a book for your home, a trip or anything else. You can add people to it and
        set budgets.
      </Paragraph>
      {confirmUrl && (
        <Paragraph>
          Please confirm that this is your email address. After that we can send you budget alerts.
        </Paragraph>
      )}
    </EmailLayout>
  );
}

export const welcomeEmail = (props: Props) =>
  renderEmail(
    props.confirmUrl ? "Welcome to Folio, please confirm your email" : "Welcome to Folio",
    <Welcome {...props} />,
  );

/** For `moon run folio-api:email-preview`. */
Welcome.PreviewProps = {
  appUrl: "https://folio.aayushsinha.me",
  name: "Asha",
  confirmUrl: "https://folio.aayushsinha.me",
} satisfies Props;
