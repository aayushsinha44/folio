import { type Channel, platforms } from "@cadence/shared";
import { ChannelAvatar } from "./channel-avatar";

/** A channel's picture, name, platform and handle, side by side. */
export function ChannelLabel({ channel }: { channel: Channel }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <ChannelAvatar channel={channel} />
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
