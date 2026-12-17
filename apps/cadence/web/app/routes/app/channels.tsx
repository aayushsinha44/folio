import { type Channel, platformIds } from "@cadence/shared";
import { Alert, redirectWithFlash } from "@foundry/ui";
import { useSearchParams } from "react-router";
import { PlatformChannels } from "../../components/channels/platform-channels";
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

/** The accounts posts can go to, a platform at a time. */
export default function Channels({ loaderData: channels, actionData }: Route.ComponentProps) {
  const [params] = useSearchParams();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Channels</h1>
        <p className="text-muted">The accounts your posts can go to. Link each one once.</p>
      </div>
      <Alert>{actionData?.error ?? params.get("error") ?? undefined}</Alert>
      {platformIds.map((platform) => (
        <PlatformChannels key={platform} platform={platform} channels={channels.filter((channel) => channel.platform === platform)} />
      ))}
    </div>
  );
}
