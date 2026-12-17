import { Link } from "react-router";

const linkClass = "font-medium text-brand-ink hover:underline";

/** "Terms of use and Privacy policy", as links, to end a sentence with. */
export function LegalLinks() {
  return (
    <>
      <Link to="/terms" className={linkClass}>
        Terms of use
      </Link>{" "}
      and{" "}
      <Link to="/privacy" className={linkClass}>
        Privacy policy
      </Link>
    </>
  );
}
