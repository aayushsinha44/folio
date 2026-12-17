import { BackLink, redirectWithFlash } from "@foundry/ui";
import { PostForm } from "../../components/posts/post-form";
import { change } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { readPost } from "../../lib/post-form";
import type { Route } from "./+types/new-post";

export const meta: Route.MetaFunction = () => titleOf("New post");

export async function clientAction({ request }: Route.ClientActionArgs) {
  const { data: body, error } = await readPost(request);
  if (!body) return { error };
  const saved = await change("/api/posts", { body });
  return saved.error ? { error: saved.error } : redirectWithFlash("/home", "🎬", "Your post is saved");
}

/** A full page, not a modal: going back would close a modal, and stop the upload with it. */
export default function NewPost({ actionData }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-3">
        <BackLink to="/home" label="Back to posts" />
        <h1 className="text-2xl font-semibold tracking-tight">New post</h1>
        <p className="text-muted">Upload the video once, then choose where it goes.</p>
      </div>
      <PostForm error={actionData?.error} submitLabel="Save post" />
    </div>
  );
}
