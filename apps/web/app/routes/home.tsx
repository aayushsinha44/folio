import { Card } from "@expense/ui";
import { api } from "../lib/api.server";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [{ title: "Expenses" }];

export const loader = () => api.health();

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <main className="mx-auto max-w-md space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Expenses</h1>
      <Card>API status: {loaderData.status}</Card>
    </main>
  );
}
