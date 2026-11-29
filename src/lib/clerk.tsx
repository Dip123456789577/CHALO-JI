import React, { type ReactNode } from "react";
import { ClerkProvider, useUser, useClerk, useAuth } from "@clerk/tanstack-start";

export function getClerkPublishableKey(): string {
  // Check Vite client-side env variables
  const metaKey =
    typeof import.meta !== "undefined" && import.meta.env
      ? (import.meta.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY as string | undefined) ||
        (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined)
      : undefined;

  if (metaKey && metaKey.trim().length > 0 && !metaKey.includes("xxxx")) {
    return metaKey.trim();
  }

  // Fallback to process.env
  if (typeof process !== "undefined" && process.env) {
    const procKey =
      process.env["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"] ||
      process.env["VITE_CLERK_PUBLISHABLE_KEY"];
    if (procKey && procKey.trim().length > 0 && !procKey.includes("xxxx")) {
      return procKey.trim();
    }
  }

  return "";
}

export function isClerkConfigured(): boolean {
  const key = getClerkPublishableKey();
  return Boolean(
    key &&
      (key.startsWith("pk_test_") || key.startsWith("pk_live_")) &&
      !key.includes("xxxx"),
  );
}

/**
 * A fallback base64 encoded publishable key for local development
 * prevents ClerkProvider from throwing "Missing publishableKey" before .env.local is filled.
 */
const DEV_FALLBACK_KEY = "pk_test_Y2xlcmsuYXVyZWxsZS5jb20k";

/**
 * AURELLE High-Jewellery Theme for Clerk components
 * Aligns with Playfair Display headings, Plus Jakarta Sans body,
 * alabaster surfaces (#F8F5F0), deep obsidian (#111111), and champagne gold (#C3A46B).
 */
export const aurelleClerkAppearance = {
  layout: {
    socialButtonsVariant: "blockButton" as const,
    logoPlacement: "inside" as const,
    showOptionalFields: false,
  },
  variables: {
    colorPrimary: "#111111",
    colorText: "#111111",
    colorTextSecondary: "#88847D",
    colorBackground: "#FFFFFF",
    colorInputBackground: "#F8F5F0",
    colorInputText: "#111111",
    colorDanger: "#991B1B",
    borderRadius: "0px",
    fontFamily: '"Plus Jakarta Sans", -apple-system, sans-serif',
    fontSize: "0.875rem",
  },
  elements: {
    rootBox: "w-full",
    card: "border border-[#111111]/10 bg-white/95 backdrop-blur-md shadow-[0_20px_50px_rgba(17,17,17,0.06)] rounded-none p-8 sm:p-10",
    headerTitle: "font-display text-2xl md:text-3xl font-normal text-[#111111] tracking-tight",
    headerSubtitle: "text-xs text-[#88847D] tracking-[0.05em] mt-1 font-sans",
    formButtonPrimary:
      "bg-[#111111] text-[#F8F5F0] hover:bg-[#C3A46B] hover:text-[#111111] uppercase tracking-[0.2em] text-xs font-semibold py-4 rounded-none transition-all duration-300 shadow-none border-0 ring-0 cursor-pointer",
    socialButtonsBlockButton:
      "border border-[#111111]/15 bg-white hover:border-[#C3A46B] hover:bg-[#F8F5F0]/60 text-[#111111] rounded-none transition-all duration-300 py-3.5 text-xs font-medium uppercase tracking-[0.08em] cursor-pointer",
    socialButtonsBlockButtonText: "font-sans font-medium text-xs text-[#111111]",
    socialButtonsProviderIcon: "w-4 h-4 mr-2",
    dividerLine: "bg-[#111111]/10",
    dividerText: "text-[10px] uppercase tracking-[0.2em] text-[#88847D] font-medium bg-white px-3",
    formFieldLabel: "text-[11px] uppercase tracking-[0.16em] font-medium text-[#111111] mb-1.5",
    formFieldInput:
      "border border-[#111111]/20 bg-[#F8F5F0]/50 rounded-none focus:border-[#C3A46B] focus:bg-white focus:ring-1 focus:ring-[#C3A46B] text-sm text-[#111111] px-4 py-3 transition-colors",
    footerActionLink:
      "text-[#C3A46B] hover:text-[#111111] font-semibold text-xs tracking-wider transition-colors",
    footerActionText: "text-xs text-[#88847D]",
    identityPreviewText: "text-xs text-[#111111] font-medium",
    identityPreviewEditButton: "text-[#C3A46B] hover:text-[#111111] text-xs font-semibold uppercase tracking-wider",
    formFieldSuccessText: "text-xs text-emerald-700",
    formFieldErrorText: "text-xs text-red-600 mt-1",
    userButtonAvatarBox: "w-8 h-8 rounded-full border border-[#C3A46B]/40 ring-1 ring-[#C3A46B]/20",
    userButtonPopoverCard:
      "rounded-none border border-[#111111]/15 bg-[#F8F5F0]/95 backdrop-blur-md shadow-[0_20px_40px_rgba(17,17,17,0.15)]",
    userButtonPopoverActionButton:
      "text-xs uppercase tracking-[0.12em] font-medium text-[#111111] hover:text-[#C3A46B] hover:bg-white/60 py-3",
    userButtonPopoverActionButtonIcon: "text-[#C3A46B]",
    userButtonPopoverFooter: "border-t border-[#111111]/10 text-xs text-[#88847D]",
    userPreviewMainIdentifier: "font-sans font-semibold text-sm text-[#111111]",
    userPreviewSecondaryIdentifier: "text-xs text-[#88847D]",
  },
};

export function ClerkAppProvider({ children }: { children: ReactNode }) {
  const configured = isClerkConfigured();
  const publishableKey = configured ? getClerkPublishableKey() : DEV_FALLBACK_KEY;

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      appearance={aurelleClerkAppearance}
      signInFallbackRedirectUrl="/account"
      signUpFallbackRedirectUrl="/account"
      signInUrl="/login"
      signUpUrl="/sign-up"
    >
      {children}
    </ClerkProvider>
  );
}

/**
 * Convenience hook that accesses Clerk user information
 */
export function useAurelleUser() {
  const { user, isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const { userId, sessionId } = useAuth();

  return {
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    userId,
    sessionId,
    user,
    signOut,
    fullName: user ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.username || "Patron" : "",
    email: user?.primaryEmailAddress?.emailAddress ?? "",
    imageUrl: user?.imageUrl ?? "",
    initials: user
      ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() || "A"
      : "A",
  };
}
