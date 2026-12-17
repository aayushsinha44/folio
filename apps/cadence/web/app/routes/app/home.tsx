import type { Channel, PostPage } from "@cadence/shared";
import { buttonClass, ConfirmEmail, CursorPages, Emoji, EmptyState, redirectWithFlash } from "@foundry/ui";
import { CalendarClock, Plus } from "lucide-react";
import { Link } from "react-router";
import { PostGrid } from "../../components/posts/post-tile";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { getUser } from "../../lib/auth";
import { useUser } from "../../lib/user";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => titleOf("Your posts");

/** A page of posts, newest first. `?after=` is the last post of the page before. */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const after = new URL(request.url).searchParams.get("after");
  const [page, channels] = await Promise.all([
    load<PostPage>(`/api/posts${after ? `?${new URLSearchParams({ after })}` : ""}`),
    load<Channel[]>("/api/channels"),
  ]);
  return { ...page, channels };
}

/** PATCH sends a new link to confirm the email. */
export async function clientAction() {
  const body = { email: (await getUser())?.email, callbackURL: "/email-confirmed" };
  const { error } = await change("/api/auth/send-verification-email", { body });
  return error ? { error } : redirectWithFlash("/home", "📬", "Check your inbox");
}

export default function Home({ loaderData: { posts, next, channels }, actionData }: Route.ComponentProps) {
  const user = useUser();
  const [firstName] = user.name.split(" ");
  const newPost = (
    <Link to="/posts/new" className={buttonClass()}>
      <Plus className="size-4" />
      New post
    </Link>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Hi {firstName} <Emoji wave>👋</Emoji>
          </h1>
          <p className="text-muted">Here are your posts.</p>
        </div>
        {posts.length > 0 && newPost}
      </div>
      {!user.emailVerified && <ConfirmEmail why="to make sure it is yours" error={actionData?.error} />}
      {posts.length > 0 ? (
        <div className="space-y-6">
          <PostGrid posts={posts} channels={channels} />
          <CursorPages next={next} />
        </div>
      ) : (
        <EmptyState
          icon={<CalendarClock />}
          title="Create your first post"
          text="Upload a video once, then choose whether it goes to YouTube, Instagram or both."
          action={newPost}
        />
      )}
    </div>
  );
}
