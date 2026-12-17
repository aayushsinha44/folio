import { redirect } from "react-router";
import { authenticate } from "../lib/auth";

export const clientAction = () => authenticate("sign-out", {}, "/");

export const clientLoader = () => redirect("/");
