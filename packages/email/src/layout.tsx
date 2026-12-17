import type { ReactNode } from "react";
import { Body, Button, Container, Head, Heading, Html, Img, Link, Preview, Section, Tailwind, Text } from "react-email";
import { type Brand, emailTheme } from "./theme";

/** The app an email is from. Its icon is `${url}/icons/icon-192.png`. */
export type EmailApp = { name: string; url: string; brand: Brand };

type Props = {
  app: EmailApp;
  title: string;
  /** Shown next to the subject in the inbox. */
  preview: string;
  action: { label: string; url: string };
  footer: ReactNode;
  children: ReactNode;
};

/** The frame of every email: one column that fits a phone, with the logo on top and one button. */
export function EmailLayout({ app, title, preview, action, footer, children }: Props) {
  return (
    <Html lang="en">
      <Tailwind config={emailTheme(app.brand)}>
        <Head>
          {/* Without this, phones show the desktop layout, only smaller. */}
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          {/* Follow the device, as the app does. */}
          <meta name="color-scheme" content="light dark" />
          <meta name="supported-color-schemes" content="light dark" />
        </Head>
        <Body className="m-0 bg-canvas font-sans text-ink dark:bg-night-canvas dark:text-night-ink">
          <Preview>{preview}</Preview>
          {/* Body leaves a light cell around its content in dark mode, so this covers it. */}
          <Section className="bg-canvas dark:bg-night-canvas">
            <Container className="max-w-[520px] px-4 py-6">
              <Link href={app.url} className="text-lg font-semibold text-ink no-underline dark:text-night-ink">
                <Img
                  src={`${app.url}/icons/icon-192.png`}
                  width="32"
                  height="32"
                  alt=""
                  className="mr-2.5 inline-block rounded-lg align-middle"
                />
                {app.name}
              </Link>
              <Section className="mt-5 rounded-xl border border-solid border-line bg-surface p-6 dark:border-night-line dark:bg-night-surface">
                <Heading className="m-0 mb-4 text-[22px] leading-7 font-semibold text-ink dark:text-night-ink">{title}</Heading>
                {children}
                <Button
                  href={action.url}
                  className="mt-2 block rounded-lg bg-brand px-5 py-3.5 text-center text-base font-semibold text-white"
                >
                  {action.label}
                </Button>
              </Section>
              <Text className="mx-1 mt-5 mb-0 text-[13px] leading-5 text-muted dark:text-night-muted">{footer}</Text>
            </Container>
          </Section>
        </Body>
      </Tailwind>
    </Html>
  );
}

export const Paragraph = ({ children }: { children: ReactNode }) => (
  <Text className="m-0 mb-4 text-base leading-6 text-ink dark:text-night-ink">{children}</Text>
);
