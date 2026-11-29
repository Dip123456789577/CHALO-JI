import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/site-layout";
import { AuthShell } from "@/components/site/auth-shell";
import { ForgotPasswordForm } from "@/components/site/forgot-password-form";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
  head: () => ({
    meta: [
      { title: "Reset Password — AURELLE Fine Jewellery" },
      {
        name: "description",
        content: "Reset your AURELLE account password securely.",
      },
    ],
  }),
});

function ForgotPasswordPage() {
  return (
    <SiteLayout>
      <AuthShell
        eyebrow="ACCOUNT RECOVERY"
        title="Reset Password."
        subtitle="Enter your email to receive an authentication code and regain access to your account."
      >
        <ForgotPasswordForm />
      </AuthShell>
    </SiteLayout>
  );
}
