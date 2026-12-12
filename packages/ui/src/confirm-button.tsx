import { type ComponentProps, type ReactNode, useState } from "react";
import { Button } from "./button";
import { Modal } from "./modal";

type Props = Pick<ComponentProps<typeof Button>, "variant" | "size"> & {
  label: string;
  icon?: ReactNode;
  title: string;
  text: string;
  /** The form that does it, given a button to submit it and one to go back. */
  children: (buttons: ReactNode) => ReactNode;
};

/** A button that asks "are you sure?" before something that cannot be undone. */
export function ConfirmButton({ label, icon, title, text, children, variant = "secondary", size }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button type="button" variant={variant} size={size} onClick={() => setOpen(true)}>
        {icon}
        {label}
      </Button>
      <Modal open={open} onClose={close} title={title} description={text}>
        {children(
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={close}>
              Go back
            </Button>
            <Button variant="danger">
              {icon}
              {label}
            </Button>
          </div>,
        )}
      </Modal>
    </>
  );
}
