import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  index("routes/landing.tsx"),
  route("sign-in", "routes/auth/sign-in.tsx"),
  route("sign-in/google", "routes/auth/sign-in-google.ts"),
  route("sign-up", "routes/auth/sign-up.tsx"),
  route("sign-out", "routes/auth/sign-out.ts"),
  route("api/auth/callback/google", "routes/auth/google-callback.ts"),
  layout("routes/app/layout.tsx", [route("home", "routes/app/home.tsx")]),
] satisfies RouteConfig;
