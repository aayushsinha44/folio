import { Flash } from "@foundry/ui";
import { type ComponentProps, useEffect, useState } from "react";
import { useNavigation } from "react-router";

const SHOWN_FOR = 3000;

/** Takes the message left by `redirectWithFlash`, so that it is shown only once. */
function takeMessage(): ComponentProps<typeof Flash> | undefined {
  const value = document.cookie.match(/(?:^|; )flash=([^;]+)/)?.[1];
  if (!value) return undefined;

  document.cookie = "flash=; Path=/; Max-Age=0";
  return JSON.parse(decodeURIComponent(value));
}

/** Good news about what was just saved. Goes away by itself. */
export function FlashMessage() {
  const { state } = useNavigation();
  const [message, setMessage] = useState<ReturnType<typeof takeMessage>>();

  useEffect(() => {
    const next = state === "idle" ? takeMessage() : undefined;
    if (next) setMessage(next);
  }, [state]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(undefined), SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [message]);

  return message && <Flash {...message} />;
}
