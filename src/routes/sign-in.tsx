import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/sign-in")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    return {
      redirect: typeof search["redirect"] === "string" ? search["redirect"] : undefined,
    };
  },
  component: SignInRedirect,
});

function SignInRedirect() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();

  useEffect(() => {
    navigate({ to: "/login", search: redirect ? { redirect } : {} });
  }, [navigate, redirect]);

  return null;
}
