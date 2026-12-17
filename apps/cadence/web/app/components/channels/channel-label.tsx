import { type Channel, platforms } from "@cadence/shared";
import { PlatformLogo } from "../platforms/platform-logo";
import { ChannelAvatar } from "./channel-avatar";

/** A channel's picture with its platform's logo on it, its name, and its platform and handle. */
export function ChannelLabel({ channel }: { channel: Channel }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span className="relative shrink-0">
        <ChannelAvatar channel={channel} />
        <span className="absolute -right-1 -bottom-1 rounded-full bg-surface p-0.5 shadow-xs">
          <PlatformLogo platform={channel.platform} className="size-3.5" />
        </span>
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium">{channel.name}</span>
        <span className="block truncate text-xs text-muted">
          {platforms[channel.platform].name}
          {channel.handle && ` · ${channel.handle}`}
        </span>
      </span>
    </span>
  );
}
