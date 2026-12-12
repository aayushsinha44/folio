import type { User } from "@expense/shared";
import type { Container } from "../../container";

export type AppEnv = { Bindings: Env; Variables: { container: Container; user: User } };
