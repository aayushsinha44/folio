import type { User } from "@folio/shared";
import { Avatar, Menu, MenuAction } from "@folio/ui";
import { ChevronDown, LogOut, Settings } from "lucide-react";
import { Link, useSubmit } from "react-router";
import { ThemePicker } from "./theme-picker";

export function UserMenu({ user }: { user: User }) {
  const submit = useSubmit();
  const signOut = () => submit(null, { method: "post", action: "/sign-out" });

  const trigger = (
    <>
      <Avatar name={user.name} />
      <ChevronDown className="size-4 text-muted" />
    </>
  );
  const header = (
    <>
      <p className="truncate text-sm font-medium">{user.name}</p>
      <p className="truncate text-xs text-muted">{user.email}</p>
    </>
  );

  return (
    <Menu label="Your account" trigger={trigger} header={header}>
      <ThemePicker />
      <MenuAction>
        {(className) => (
          <Link to="/profile" className={className}>
            <Settings className="size-4 text-muted" />
            Profile settings
          </Link>
        )}
      </MenuAction>
      <MenuAction>
        {(className) => (
          <button type="button" onClick={signOut} className={className}>
            <LogOut className="size-4 text-muted" />
            Sign out
          </button>
        )}
      </MenuAction>
    </Menu>
  );
}
