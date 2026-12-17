import type { Channel } from "@cadence/shared";
import { Avatar } from "@foundry/ui";

/** The channel's picture from its platform, or its initials. */
export function ChannelAvatar({ channel }: { channel: Channel }) {
  if (!channel.avatarUrl) return <Avatar name={channel.name} />;
  return <img src={channel.avatarUrl} alt="" className="size-9 shrink-0 rounded-full object-cover" referrerPolicy="no-referrer" />;
}
