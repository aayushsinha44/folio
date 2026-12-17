import type { Channel } from "@cadence/shared";
import { Alert, buttonClass, Card, Chip, ConfirmButton, EmptyState, redirectWithFlash } from "@foundry/ui";
import { Radio, Unlink } from "lucide-react";
import { Form, useSearchParams } from "react-router";
import { ChannelLabel } from "../../components/channels/channel-label";
import { LinkButtons } from "../../components/channels/link-buttons";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/channels";

export const meta: Route.MetaFunction = () => titleOf("Channels");

export const clientLoader = () => load<Channel[]>("/api/channels");

/** DELETE unlinks a channel. */
export async function clientAction({ request }: Route.ClientActionArgs) {
  const form = await request.formData();
  const { error } = await change(`/api/channels/${form.get("channelId")}`, { method: "DELETE" });
  return error ? { error } : redirectWithFlash("/channels", "🔌", `${form.get("name")} is unlinked`);
}

export default function Channels({ loaderData: channels, actionData }: Route.ComponentProps) {
  const [params] = useSearchParams();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Channels</h1>
        <p className="text-muted">The accounts your posts can go to. Link each one once.</p>
      </div>
      <Alert>{actionData?.error ?? params.get("error") ?? undefined}</Alert>
      {channels.length > 0 ? (
        <Card flush>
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
                    text="Drafts stop going to it. To link it again, use the buttons below. To remove Cadence's access entirely, also remove it in the platform's settings."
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
                    <a href={`/api/channels/${channel.platform}/connect`} className={buttonClass({ size: "small" })}>
                      Link again
                    </a>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <EmptyState
          icon={<Radio />}
          title="Link your first channel"
          text="Cadence posts to YouTube channels and professional Instagram accounts that you link here."
        />
      )}
      <LinkButtons />
    </div>
  );
}
