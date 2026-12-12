import { userContext } from "../../lib/user-context";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [{ title: "Home | Expenses" }];

export const loader = ({ context }: Route.LoaderArgs) => context.get(userContext);

export default function Home({ loaderData: user }: Route.ComponentProps) {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">Hello, {user.name}</h1>
      <p className="text-stone-600">You are signed in as {user.email}. Your expenses will appear here.</p>
    </div>
  );
}
