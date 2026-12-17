import { type PlatformId, platforms } from "@cadence/shared";
import { Card, CheckField } from "@foundry/ui";
import type { ReactNode } from "react";

type Props = {
  platform: PlatformId;
  chosen: boolean;
  onChoose: (chosen: boolean) => void;
  /** Why the video cannot go there, which turns the platform off. */
  problem?: string;
  children: ReactNode;
};

/** One platform a post can go to: a switch, and that platform's own settings while it is on. */
export function PlatformSection({ platform, chosen, onChoose, problem, children }: Props) {
  const { name } = platforms[platform];

  return (
    <Card>
      <div className="space-y-5">
        <CheckField
          label={`Post to ${name}`}
          hint={problem ?? `Settings that only ${name} has.`}
          name={platform}
          checked={chosen && !problem}
          disabled={!!problem}
          onChange={(event) => onChoose(event.target.checked)}
        />
        {chosen && !problem && children}
      </div>
    </Card>
  );
}
