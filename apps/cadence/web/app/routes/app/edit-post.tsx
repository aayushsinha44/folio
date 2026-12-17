import type { Channel, PostWithVideo } from "@cadence/shared";
import { BackLink, ConfirmButton, redirectWithFlash } from "@foundry/ui";
import { Trash2 } from "lucide-react";
import { Form } from "react-router";
import { PostForm } from "../../components/posts/post-form";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { readPost } from "../../lib/post-form";
import type { Route } from "./+types/edit-post";

export const meta: Route.MetaFunction = ({ loaderData }) => titleOf(loaderData?.post.title ?? "Post");

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const [post, channels] = await Promise.all([load<PostWithVideo>(`/api/posts/${params.postId}`), load<Channel[]>("/api/channels")]);
  return { post, channels };
}

/** POST saves the post, DELETE deletes it with its files. */
export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const path = `/api/posts/${params.postId}`;

  if (request.method === "DELETE") {
    const { error } = await change(path, { method: "DELETE" });
    return error ? { error } : redirectWithFlash("/home", "🧹", "The post is deleted");
  }

  const { data: body, error } = await readPost(request);
  if (!body) return { error };
  const saved = await change(path, { method: "PUT", body });
  return saved.error ? { error: saved.error } : redirectWithFlash("/home", "✨", "Your post is saved");
}

export default function EditPost({ loaderData: { post, channels }, actionData }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <BackLink to="/home" label="Back to posts" />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{post.title}</h1>
          <p className="text-muted">A draft. Publishing comes once channels can be connected.</p>
        </div>
        <ConfirmButton
          label="Delete"
          icon={<Trash2 className="size-4" />}
          title="Delete this post?"
          text="Its video and thumbnail are deleted too. This cannot be undone."
        >
          {(buttons) => <Form method="delete">{buttons}</Form>}
        </ConfirmButton>
      </div>
      <PostForm key={post.id} post={post} channels={channels} error={actionData?.error} submitLabel="Save changes" />
    </div>
  );
}
