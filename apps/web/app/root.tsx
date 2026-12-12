import type { ReactNode } from "react";
import {
  type ErrorResponse,
  isRouteErrorResponse,
  Links,
  type LinksFunction,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { FlashMessage } from "./components/flash-message";
import { ProgressBar } from "./components/progress-bar";
import { APP_NAME } from "./lib/app-name";
import { useTheme } from "./lib/theme";
import { readTheme } from "./lib/theme.server";
import type { Route } from "./+types/root";
import "./app.css";

export const links: LinksFunction = () => [
  { rel: "manifest", href: "/manifest.webmanifest" },
  { rel: "icon", href: "/icons/icon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
];

export const loader = async ({ request }: Route.LoaderArgs) => ({ theme: await readTheme(request) });

export function Layout({ children }: { children: ReactNode }) {
  const { theme } = useTheme();

  return (
    <html lang="en" style={{ colorScheme: theme === "auto" ? undefined : theme }}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#4f46e5" />
        <meta name="apple-mobile-web-app-title" content={APP_NAME} />
        <Meta />
        <Links />
      </head>
      <body className="bg-canvas font-sans text-ink antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <>
      <ProgressBar />
      <FlashMessage />
      <Outlet />
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  // Messages from the API are text. React Router's own "no route" error is not.
  const message = isRouteErrorResponse(error) && error.status < 500 && errorText(error);

  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">{message || "Something went wrong"}</h1>
      <a href="/home" className="font-medium text-brand-ink hover:underline">
        Go to your books
      </a>
    </main>
  );
}

const errorText = ({ data, internal }: ErrorResponse & { internal?: boolean }) =>
  internal || typeof data !== "string" ? "Page not found" : data;
