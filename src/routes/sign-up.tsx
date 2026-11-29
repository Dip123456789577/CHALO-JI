import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useUser } from "@clerk/tanstack-start";
import { SiteLayout } from "@/components/site/site-layout";
import { AuthShell } from "@/components/site/auth-shell";
import { SignUpForm } from "@/components/site/sign-up-form";

export const Route = createFileRoute("/sign-up")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    return {
      redirect: typeof search["redirect"] === "string" ? search["redirect"] : undefined,
    };
  },
  component: SignUpPage,
  head: () => ({
    meta: [
      { title: "Create Your Account — AURELLE Fine Jewellery" },
      {
        name: "description",
        content:
          "Register for an exclusive AURELLE account to save bespoke jewellery designs, track orders, and receive private previews.",
      },
    ],
  }),
});

function SignUpPage() {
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
        eyebrow="JOIN THE ATELIER"
        title="Create Your Account."
        subtitle="Become an Aurelle patron to receive tailored styling advice, private previews, and saved collections."
        footerPrompt={
          <p>
            Already an Aurelle member?{" "}
            <Link
              to="/login"
              search={redirect ? { redirect } : {}}
              className="font-semibold text-[#111111] hover:text-[#C3A46B] underline underline-offset-4 ml-1 transition-colors"
            >
              Sign in →
            </Link>
          </p>
        }
      >
        <SignUpForm redirectUrl={redirect || "/account"} />
      </AuthShell>
    </SiteLayout>
  );
}
