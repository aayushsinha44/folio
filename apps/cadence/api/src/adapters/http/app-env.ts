import type { Container } from "../../container";

export type User = { id: string; name: string; email: string; emailVerified: boolean; image: string | null };

export type AppEnv = { Bindings: Env; Variables: { container: Container; user: User } };
