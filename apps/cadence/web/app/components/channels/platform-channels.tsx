import { type Channel, type PlatformId, platforms } from "@cadence/shared";
import { Card, Chip, ConfirmButton } from "@foundry/ui";
import { Link2, RefreshCw, Unlink } from "lucide-react";
import { Form } from "react-router";
import { PlatformLogo } from "../platforms/platform-logo";
import { platformStyle } from "../platforms/platform-style";
import { ChannelLabel } from "./channel-label";

const what: Record<PlatformId, string> = {
  youtube: "YouTube channels. A Short goes up as an upright video of 3 minutes or less.",
  instagram: "Professional Instagram accounts, for Reels.",
};

/**
 * One platform's channels, under its logo, with a button in its colour to link another. Linking leaves the
 * app for the platform's own page, which brings the person back here.
 */
export function PlatformChannels({ platform, channels }: { platform: PlatformId; channels: Channel[] }) {
  const { name } = platforms[platform];
  const connect = `/api/channels/${platform}/connect`;
  const button = `inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${platformStyle[platform].button}`;

  return (
    <Card flush>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`rounded-xl p-2 ${platformStyle[platform].soft}`}>
            <PlatformLogo platform={platform} className="size-6" />
          </span>
          <div className="min-w-0">
            <h2 className="font-semibold">{name}</h2>
            <p className="text-xs text-pretty text-muted">{what[platform]}</p>
          </div>
        </div>
        <a href={connect} className={button}>
          <Link2 className="size-4" />
          Link
        </a>
      </div>
      {channels.length > 0 ? (
        <ul className="divide-y divide-line">
          {channels.map((channel) => (
            <li key={channel.id} className="space-y-3 px-5 py-3">
              <div className="flex items-center justify-between gap-4">
                <ChannelLabel channel={channel} />
                <ConfirmButton
                  label="Unlink"
                  size="small"
                  icon={<Unlink className="size-4" />}
                  title={`Unlink ${channel.name}?`}
                  text={`Drafts stop going to it. To remove Cadence's access entirely, also remove it in ${name}'s settings.`}
                >
                  {(buttons) => (
                    <Form method="delete">
                      <input type="hidden" name="channelId" value={channel.id} />
                      <input type="hidden" name="name" value={channel.name} />
                      {buttons}
                    </Form>
                  )}
                </ConfirmButton>
              </div>
              {channel.status === "revoked" && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Chip tone="danger">Needs linking again</Chip>
                  <a href={connect} className={button}>
                    <RefreshCw className="size-4" />
                    Link again
                  </a>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-4 text-sm text-muted">No {name} account linked yet.</p>
      )}
    </Card>
  );
}
