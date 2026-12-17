import { platformIds, platforms } from "@cadence/shared";
import { buttonClass } from "@foundry/ui";
import { Link2 } from "lucide-react";

/**
 * Leaves the app for each platform's page that asks to allow Cadence. Plain links, as the API
 * sends the browser on, and the platform brings it back to the channels page.
 */
export function LinkButtons() {
  return (
    <div className="flex flex-wrap gap-2">
      {platformIds.map((platform) => (
        <a key={platform} href={`/api/channels/${platform}/connect`} className={buttonClass({ variant: "secondary" })}>
          <Link2 className="size-4" />
          Link {platforms[platform].name}
        </a>
      ))}
    </div>
  );
}
