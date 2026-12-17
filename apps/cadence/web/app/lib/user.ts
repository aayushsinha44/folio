import { useRouteLoaderData } from "react-router";
import type { User } from "./auth";

/** The signed-in user. Set for every route inside the app layout. */
export const useUser = () => useRouteLoaderData("app") as User;
