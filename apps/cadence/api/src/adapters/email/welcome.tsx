import { EmailLayout, Paragraph, renderEmail } from "@foundry/email";
import { cadence } from "./cadence";

type Props = { appUrl: string; name: string; confirmUrl?: string };

const about = "Cadence posts your Reels and Shorts to YouTube and Instagram at the time you pick.";

/**
 * Until the address is confirmed, anyone could have typed it. So the name they chose is left out, or
 * it could be used to send a stranger a message.
 */
export default function Welcome({ appUrl, name, confirmUrl }: Props) {
  return (
    <EmailLayout
      app={cadence(appUrl)}
      title={confirmUrl ? "Welcome to Cadence 👋" : `Welcome to Cadence, ${name} 👋`}
      preview={about}
      action={
        confirmUrl
          ? { label: "Confirm your email", url: confirmUrl }
          : { label: "Open Cadence", url: `${appUrl}/home` }
      }
      footer="You get this because this address was used to create a Cadence account."
    >
      <Paragraph>{about}</Paragraph>
      <Paragraph>
        Cadence is a personal project, made for its owner's own channels. Please read the terms and
        privacy policy on the site before you rely on it.
      </Paragraph>
      {confirmUrl && <Paragraph>Please confirm that this is your email address.</Paragraph>}
    </EmailLayout>
  );
}

export const welcomeEmail = (props: Props) =>
  renderEmail(
    props.confirmUrl ? "Welcome to Cadence, please confirm your email" : "Welcome to Cadence",
    <Welcome {...props} />,
  );

/** For `moon run cadence-api:email-preview`. */
Welcome.PreviewProps = {
  appUrl: "https://cadence.aayushsinha.me",
  name: "Asha",
  confirmUrl: "https://cadence.aayushsinha.me",
} satisfies Props;
