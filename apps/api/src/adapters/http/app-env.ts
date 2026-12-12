import type { User } from "@expense/shared";
import type { MemberBook } from "../../application/ports/book-repository";
import type { Container } from "../../container";

export type AppEnv = { Bindings: Env; Variables: { container: Container; user: User } };

/** For routes inside one book, after `requireMember`. */
export type BookEnv = AppEnv & { Variables: { book: MemberBook } };
