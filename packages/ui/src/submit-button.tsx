import { type ComponentProps, type ReactNode, useState } from "react";
import { useNavigation } from "react-router";
import { Button } from "./button";
import { Spinner } from "./spinner";

type Props = ComponentProps<typeof Button> & { icon?: ReactNode };

/** The button of a form. Cannot be pressed again while saving, and shows a spinner if it was used. */
export function SubmitButton({ icon, children, ...props }: Props) {
  const [pressed, setPressed] = useState(false);
  const busy = useNavigation().state !== "idle";

  return (
    <Button {...props} disabled={busy || props.disabled} onClick={() => setPressed(true)}>
      {busy && pressed ? <Spinner /> : icon}
      {children}
    </Button>
  );
}
