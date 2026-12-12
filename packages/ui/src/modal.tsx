import { Description, Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { buttonClass } from "./button";

type Props = {
  open?: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children: ReactNode;
};

/** A window over the page. On a phone it slides in from the bottom. */
export function Modal({ open = true, onClose, title, description, children }: Props) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-20">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-200 data-closed:opacity-0"
      />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-end justify-center sm:items-center sm:p-6">
          <DialogPanel
            transition
            className="w-full max-w-lg space-y-5 rounded-t-2xl border border-line bg-surface p-5 text-ink shadow-xl transition duration-200 data-closed:translate-y-6 data-closed:opacity-0 sm:rounded-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <DialogTitle className="text-lg font-semibold tracking-tight">{title}</DialogTitle>
                <Description className="text-sm text-muted">{description}</Description>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className={buttonClass({ variant: "quiet", size: "icon" })}
              >
                <X className="size-5" />
              </button>
            </div>
            {children}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
