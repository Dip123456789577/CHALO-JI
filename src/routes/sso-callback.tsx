import { createFileRoute } from "@tanstack/react-router";
import { AuthenticateWithRedirectCallback } from "@clerk/tanstack-start";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/sso-callback")({
  component: SSOCallbackPage,
  head: () => ({
    meta: [
      { title: "Verifying Authentication — AURELLE" },
      { name: "robots", content: "noindex" },
    ],
  }),
});

function SSOCallbackPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F5F0] px-4 text-center">
      {/* Brand */}
      <span className="font-display text-2xl sm:text-3xl tracking-[0.35em] text-[#111111] mb-6">
        AURELLE
      </span>

      {/* Luxury Loading Animation */}
      <div className="border border-[#111111]/10 bg-white/90 backdrop-blur-md p-8 sm:p-10 shadow-lg max-w-sm w-full">
        <div className="flex justify-center mb-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#C3A46B]" />
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C3A46B] mb-2">
          Secure Authorization
        </p>
        <h2 className="font-display text-xl text-[#111111]">
          Connecting Your Account
        </h2>
        <p className="mt-2 text-xs text-[#88847D] leading-relaxed">
          Finalizing secure verification with Clerk. You will be redirected momentarily...
        </p>

        {/* Official Clerk OAuth callback handler */}
        <div className="mt-4 opacity-0 h-0 overflow-hidden">
          <AuthenticateWithRedirectCallback />
        </div>
      </div>
    </div>
  );
}
