import type { Currency, User } from "@expense/shared";
import { createContext, useRouteLoaderData } from "react-router";

/** By the time a page loads, the user always has a default currency. */
export type SignedInUser = User & { currency: Currency };

/** The signed-in user. Set for every route inside the app layout. */
export const userContext = createContext<SignedInUser>();

export const useUser = () => useRouteLoaderData("app") as SignedInUser;
