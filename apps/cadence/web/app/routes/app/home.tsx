import type { Channel, Post } from "@cadence/shared";
import { buttonClass, ConfirmEmail, Emoji, EmptyState, redirectWithFlash } from "@foundry/ui";
import { CalendarClock, Plus } from "lucide-react";
import { Link } from "react-router";
import { PostList } from "../../components/posts/post-list";
import { change, load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { getUser } from "../../lib/auth";
import { useUser } from "../../lib/user";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => titleOf("Your posts");

export async function clientLoader() {
  const [posts, channels] = await Promise.all([load<Post[]>("/api/posts"), load<Channel[]>("/api/channels")]);
  return { posts, channels };
}

/** PATCH sends a new link to confirm the email. */
export async function clientAction() {
  const body = { email: (await getUser())?.email, callbackURL: "/email-confirmed" };
  const { error } = await change("/api/auth/send-verification-email", { body });
  return error ? { error } : redirectWithFlash("/home", "📬", "Check your inbox");
}

export default function Home({ loaderData: { posts, channels }, actionData }: Route.ComponentProps) {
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
        <PostList posts={posts} channels={channels} />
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
