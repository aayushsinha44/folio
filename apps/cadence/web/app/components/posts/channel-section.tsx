import type { Channel } from "@cadence/shared";
import { Card } from "@foundry/ui";
import type { ReactNode } from "react";
import { ChannelLabel } from "../channels/channel-label";
import { platformStyle } from "../platforms/platform-style";

type Props = {
  channel: Channel;
  chosen: boolean;
  onChoose: (chosen: boolean) => void;
  /** Why the video cannot go there, which turns the channel off. */
  problem?: string;
  /** The channel's settings, while it is chosen. */
  children: ReactNode;
};

/** One channel a post can go to: a switch, and its platform's settings while it is on. */
export function ChannelSection({ channel, chosen, onChoose, problem, children }: Props) {
  const on = chosen && !problem;

  return (
    <Card>
      <div className="space-y-5">
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <ChannelLabel channel={channel} />
          <input
            type="checkbox"
            aria-label={`Post to ${channel.name}`}
            className={`size-5 shrink-0 ${platformStyle[channel.platform].accent}`}
            checked={on}
            disabled={!!problem}
            onChange={(event) => onChoose(event.target.checked)}
          />
        </label>
        {problem && <p className="text-sm text-muted">{problem}</p>}
        {on && (
          <>
            <input type="hidden" name="targets" value={channel.id} />
            <input type="hidden" name={`${channel.id}.platform`} value={channel.platform} />
            {children}
          </>
        )}
      </div>
    </Card>
  );
}
