import type { User } from "@expense/shared";
import { createContext } from "react-router";

/** The signed-in user. Set for every route inside the app layout. */
export const userContext = createContext<User>();
