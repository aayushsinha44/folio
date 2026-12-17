import { SiteHeader } from "@foundry/ui";
import type { ReactNode } from "react";
import { APP_NAME } from "../lib/app-name";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "../lib/legal";
import { SiteFooter } from "./site-footer";

type Props = { title: string; children: ReactNode };

/** A page of plain text, such as the terms. Sections are `LegalSection`. */
export function LegalPage({ title, children }: Props) {
  return (
    <>
      <SiteHeader name={APP_NAME} />
      <main className="mx-auto max-w-2xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted">Last updated {LEGAL_UPDATED}</p>
        </div>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

/** One titled part of a legal page. Lists inside it get bullets. */
export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 text-pretty [&_a]:font-medium [&_a]:text-brand-ink [&_a:hover]:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

/** The owner's address, as a link that opens an email to it. */
export function ContactEmail() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}

/** The box at the top of each legal page: this is a personal app. */
export function PersonalUseNote() {
  return (
    <p className="rounded-xl border border-line bg-brand-soft p-4 text-sm text-pretty">
      <strong>{APP_NAME} is a personal project</strong>, built by one person to post to their own
      channels. It is not a company or a service with support. If privacy matters to you, run your own
      copy instead: the code is public, and it runs on your own Cloudflare account.
    </p>
  );
}
