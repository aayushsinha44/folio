import type { InstagramSettings } from "@cadence/shared";
import { CheckField, TextAreaField } from "@foundry/ui";
import { LayoutGrid, MessageSquareText } from "lucide-react";

export function InstagramFields({ settings }: { settings: InstagramSettings | null }) {
  return (
    <div className="space-y-5">
      <TextAreaField
        label="Caption"
        icon={<MessageSquareText />}
        hint="Leave it empty to use the description, then the tags as hashtags. Up to 2,200 characters and 30 hashtags."
        name="instagram.caption"
        maxLength={2200}
        defaultValue={settings?.caption ?? ""}
      />
      <CheckField
        label="Also show in the feed"
        icon={<LayoutGrid />}
        hint="Shows the Reel on your profile grid and in followers' feeds, not only in the Reels tab."
        name="instagram.shareToFeed"
        defaultChecked={settings?.shareToFeed ?? true}
      />
    </div>
  );
}
