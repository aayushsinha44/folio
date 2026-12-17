import { MenuAction } from "@foundry/ui";
import { Settings } from "lucide-react";
import { Link } from "react-router";

/** The user menu's link to the profile. */
export function ProfileLink() {
  return (
    <MenuAction>
      {(className) => (
        <Link to="/profile" className={className}>
          <Settings className="size-4 text-muted" />
          Profile settings
        </Link>
      )}
    </MenuAction>
  );
}
