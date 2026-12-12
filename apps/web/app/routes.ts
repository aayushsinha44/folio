import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  index("routes/landing.tsx"),
  route("theme", "routes/theme.ts"),
  route("sign-in", "routes/auth/sign-in.tsx"),
  route("sign-in/google", "routes/auth/sign-in-google.ts"),
  route("sign-up", "routes/auth/sign-up.tsx"),
  route("sign-out", "routes/auth/sign-out.ts"),
  route("api/auth/verify-email", "routes/auth/verify-email.ts"),
  route("api/auth/callback/google", "routes/auth/google-callback.ts"),
  layout("routes/app/layout.tsx", { id: "app" }, [
    // A route inside another page opens as a modal over it.
    route("home", "routes/app/home.tsx", [
      route("new", "routes/app/new-book.tsx"),
      route("restore", "routes/app/restore-book.tsx"),
    ]),
    route("profile", "routes/app/profile.tsx"),
    route("join/:token", "routes/app/join.tsx"),
    route("books/:bookId", "routes/app/book/layout.tsx", { id: "book" }, [
      index("routes/app/book/index.ts"),
      route("expenses", "routes/app/book/expenses.tsx", { id: "expenses" }, [
        route("new", "routes/app/book/new-expense.tsx"),
        route(":expenseId", "routes/app/book/edit-expense.tsx"),
      ]),
      route("reports", "routes/app/book/reports.tsx"),
      route("budgets", "routes/app/book/budgets/budgets.tsx", [
        route("new", "routes/app/book/budgets/new-budget.tsx"),
        route(":targetId", "routes/app/book/budgets/edit-budget.tsx"),
      ]),
      route("people", "routes/app/book/people.tsx", [
        route(":personId/invite", "routes/app/book/invite-person.tsx"),
      ]),
      route("settings", "routes/app/book/settings.tsx", [
        route("import/expenses", "routes/app/book/transfer/import-expenses.tsx"),
        route("import/settings", "routes/app/book/transfer/import-settings.tsx"),
      ]),
      route("export/expenses", "routes/app/book/transfer/export-expenses.ts"),
      route("export/settings", "routes/app/book/transfer/export-settings.ts"),
    ]),
  ]),
] satisfies RouteConfig;
