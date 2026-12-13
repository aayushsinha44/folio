import { redirect } from "react-router";
import { authenticate } from "../../lib/auth";
import type { Route } from "./+types/sign-out";

export const clientAction = ({ request }: Route.ClientActionArgs) => authenticate("sign-out", {}, "/");

export const clientLoader = () => redirect("/");
