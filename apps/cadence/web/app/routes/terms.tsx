import { Link } from "react-router";
import { LegalPage, LegalSection, PersonalUseNote } from "../components/legal-page";
import { titleOf } from "../lib/app-name";
import { CONTACT_URL, SOURCE_URL } from "../lib/legal";
import type { Route } from "./+types/terms";

export const meta: Route.MetaFunction = () => titleOf("Terms of use");

export default function Terms() {
  return (
    <LegalPage title="Terms of use">
      <PersonalUseNote />
      <LegalSection title="Personal use">
        <p>
          Cadence is made for its owner's own use. You may use it too, at your own risk, by accepting
          these terms. Your access can be limited or removed at any time, without notice or a reason.
        </p>
      </LegalSection>
      <LegalSection title="No promises">
        <p>
          Cadence is provided as it is, with no warranty of any kind. It may change, stop working or
          shut down at any time, and what you stored in it may be lost.
        </p>
        <p>
          Posts may be late, fail, or not go out at all, for example when YouTube or Instagram change
          their rules, refuse a video or limit how much can be posted. Keep your own copy of every video.
          The owner is not responsible for any loss caused by using Cadence, including missed posts or
          action taken against your accounts.
        </p>
      </LegalSection>
      <LegalSection title="What you post">
        <ul>
          <li>You are responsible for everything you upload and schedule.</li>
          <li>Only post what you have the right to post.</li>
          <li>
            Follow the <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a> and
            Instagram's <a href="https://help.instagram.com/581066165581870">Terms of Use</a> and
            Community Guidelines. Connecting YouTube means you agree to YouTube's terms.
          </li>
          <li>Do not use Cadence for spam, for anything illegal, or to harm others.</li>
          <li>Do not try to break, overload or get around the limits of the app.</li>
        </ul>
      </LegalSection>
      <LegalSection title="Your account">
        <p>
          Keep your password to yourself. You can ask for your account to be deleted at any time, see
          the <Link to="/privacy">Privacy policy</Link>.
        </p>
      </LegalSection>
      <LegalSection title="Better: run your own">
        <p>
          If you rely on scheduled posts, or want your data to stay yours, run your own copy. The{" "}
          <a href={SOURCE_URL}>code is public</a>, and it runs on your own Cloudflare account.
        </p>
      </LegalSection>
      <LegalSection title="Changes and contact">
        <p>
          These terms may change, and the date at the top shows when they last did. Using Cadence
          after a change means you accept it. For questions, <a href={CONTACT_URL}>contact the owner</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
