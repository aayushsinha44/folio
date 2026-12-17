import type { PlatformId } from "./platforms";

/** An account on a platform that the user linked, which posts can go to. Its tokens never leave the API. */
export type Channel = {
  id: string;
  platform: PlatformId;
  name: string;
  /** Such as @handle, when the platform has one. */
  handle: string | null;
  avatarUrl: string | null;
  /** `revoked` when the platform no longer lets Cadence post: the user links it again. */
  status: "linked" | "revoked";
};
