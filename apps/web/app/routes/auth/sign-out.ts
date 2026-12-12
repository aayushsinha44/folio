import { redirect } from "react-router";
import { authenticate } from "../../lib/auth.server";
import type { Route } from "./+types/sign-out";

export const action = ({ request }: Route.ActionArgs) => authenticate(request, "sign-out", {}, "/");

export const loader = () => redirect("/");
