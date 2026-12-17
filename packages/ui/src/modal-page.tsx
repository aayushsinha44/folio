import { Alert } from "./alert";
import { Modal } from "./modal";
import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";

type Props = { title: string; description: string; error?: string; children: ReactNode };

/** A page shown as a modal over its parent page. Closing it goes back to the parent. */
export function ModalPage({ error, children, ...text }: Props) {
  const navigate = useNavigate();
  const { search } = useLocation();

  return (
    <Modal {...text} onClose={() => navigate({ pathname: "..", search })}>
      <Alert>{error}</Alert>
      {children}
    </Modal>
  );
}
