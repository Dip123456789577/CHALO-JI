import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useUser } from "@clerk/tanstack-start";
import { SiteLayout } from "@/components/site/site-layout";
import { AuthShell } from "@/components/site/auth-shell";
import { LoginForm } from "@/components/site/login-form";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    return {
      redirect: typeof search["redirect"] === "string" ? search["redirect"] : undefined,
    };
  },
  component: LoginPage,
  head: () => ({
    meta: [
      { title: "Sign In — AURELLE Fine Jewellery" },
      {
        name: "description",
        content:
          "Sign in to your AURELLE account to view your bespoke orders, saved pieces, and member salon.",
      },
    ],
  }),
});

function LoginPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { isSignedIn, isLoaded } = useUser();

  // If already logged in, redirect to destination
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      navigate({ to: redirect || "/account" });
    }
  }, [isLoaded, isSignedIn, redirect, navigate]);

  return (
    <SiteLayout>
      <AuthShell
        eyebrow="ATELIER SALON"
        title="Welcome Back."
        subtitle="Sign in to access your bespoke orders, curated wishlist, and member privileges."
        footerPrompt={
          <p>
            New to Aurelle?{" "}
            <Link
              to="/sign-up"
              search={redirect ? { redirect } : {}}
              className="font-semibold text-[#111111] hover:text-[#C3A46B] underline underline-offset-4 ml-1 transition-colors"
            >
              Create an account →
            </Link>
          </p>
        }
      >
        <LoginForm redirectUrl={redirect || "/account"} />
      </AuthShell>
    </SiteLayout>
  );
}
