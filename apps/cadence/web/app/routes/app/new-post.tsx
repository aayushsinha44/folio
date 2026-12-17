import type { Channel } from "@cadence/shared";
import { BackLink, buttonClass, EmptyState, redirectWithFlash } from "@foundry/ui";
import { Radio } from "lucide-react";
import { Link } from "react-router";
import { PostForm } from "../../components/posts/post-form";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { readPost } from "../../lib/post-form";
import type { Route } from "./+types/new-post";

export const meta: Route.MetaFunction = () => titleOf("New post");

export const clientLoader = () => load<Channel[]>("/api/channels");

export async function clientAction({ request }: Route.ClientActionArgs) {
  const { data: body, error } = await readPost(request);
  if (!body) return { error };
  const saved = await change("/api/posts", { body });
  return saved.error ? { error: saved.error } : redirectWithFlash("/home", "🎬", "Your post is saved");
}

/** A full page, not a modal: going back would close a modal, and stop the upload with it. */
export default function NewPost({ loaderData: channels, actionData }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-3">
        <BackLink to="/home" label="Back to posts" />
        <h1 className="text-2xl font-semibold tracking-tight">New post</h1>
        <p className="text-muted">Upload the video once, then choose where it goes.</p>
      </div>
      {channels.length > 0 ? (
        <PostForm channels={channels} error={actionData?.error} submitLabel="Save post" />
      ) : (
        <EmptyState
          icon={<Radio />}
          title="Link a channel first"
          text="A post goes to the YouTube channels and Instagram accounts you link."
          action={
            <Link to="/channels" className={buttonClass()}>
              Go to channels
            </Link>
          }
        />
      )}
    </div>
  );
}
