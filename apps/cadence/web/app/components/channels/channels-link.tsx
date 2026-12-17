import { MenuAction } from "@foundry/ui";
import { Radio } from "lucide-react";
import { Link } from "react-router";

/** The user menu's link to the linked channels. */
export function ChannelsLink() {
  return (
    <MenuAction>
      {(className) => (
        <Link to="/channels" className={className}>
          <Radio className="size-4 text-muted" />
          Channels
        </Link>
      )}
    </MenuAction>
  );
}
