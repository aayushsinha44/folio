import type { ReactNode } from "react";
import {
  type ErrorResponse,
  isRouteErrorResponse,
  Links,
  type LinksFunction,
  Meta,
  type MetaFunction,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { themeScript } from "@foundry/ui";
import { FlashMessage } from "./components/flash-message";
import { PageSkeleton } from "./components/page-skeleton";
import { ProgressBar } from "./components/progress-bar";
import { APP_NAME } from "./lib/app-name";
import type { Route } from "./+types/root";
import "./app.css";

export const links: LinksFunction = () => [
  { rel: "manifest", href: "/manifest.webmanifest" },
  { rel: "icon", href: "/icons/icon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
];

/** Pages give their own title. */
export const meta: MetaFunction = () => [{ title: APP_NAME }];

export function Layout({ children }: { children: ReactNode }) {
  return (
    // The theme script may add `data-theme` before React starts.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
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

/** Shown while the first page loads. */
export function HydrateFallback() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <PageSkeleton />
    </main>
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
