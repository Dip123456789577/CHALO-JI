import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useSignIn } from "@clerk/tanstack-start";
import { Eye, EyeOff, Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { GoogleIcon, GitHubIcon } from "./auth-icons";
import { isClerkConfigured } from "@/lib/clerk";

interface LoginFormProps {
  redirectUrl?: string;
}

export function LoginForm({ redirectUrl = "/account" }: LoginFormProps) {
  const navigate = useNavigate();
  const { isLoaded, signIn, setActive } = useSignIn();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "github" | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const clerkReady = isClerkConfigured();

  const handleOAuth = async (provider: "oauth_google" | "oauth_github") => {
    if (!clerkReady) {
      toast.info(
        "Clerk Keys Required",
        {
          description: "Please configure NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in .env.local to activate live OAuth.",
        }
      );
      return;
    }

    if (!isLoaded || !signIn) return;

    setErrorMessage("");
    setOauthLoading(provider === "oauth_google" ? "google" : "github");

    try {
      await signIn.authenticateWithRedirect({
        strategy: provider,
        redirectUrl: "/sso-callback",
        redirectUrlComplete: redirectUrl,
      });
    } catch (err: unknown) {
      setOauthLoading(null);
      const message =
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.longMessage ||
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.message ||
        "Social authentication was interrupted or failed. Please try again.";
      setErrorMessage(message);
      toast.error("Authentication failed", { description: message });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Please enter both your email address and password.");
      return;
    }

    if (!clerkReady) {
      toast.info("Clerk Setup Notice", {
        description:
          "To complete live sign-in, add your NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY to .env.local.",
      });
      return;
    }

    if (!isLoaded || !signIn) return;

    setLoading(true);

    try {
      const result = await signIn.create({
        identifier: email.trim().toLowerCase(),
        password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        toast.success("Welcome back", {
          description: "You have signed in to your Aurelle account.",
        });
        navigate({ to: redirectUrl });
      } else {
        // Additional factor / verification if user has MFA
        console.warn("SignIn requires second factor:", result);
        setErrorMessage("Additional verification is required for this account.");
      }
    } catch (err: unknown) {
      const message =
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.longMessage ||
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.message ||
        "Invalid email or password. Please verify your credentials and try again.";
      setErrorMessage(message);
      toast.error("Sign in failed", { description: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuration Advisory if keys are missing */}
      {!clerkReady && (
        <div className="border border-[#C3A46B]/40 bg-[#F8F5F0] p-4 text-xs text-[#111111] space-y-1">
          <div className="flex items-center gap-2 font-semibold text-[#8C6D34]">
            <AlertCircle className="w-4 h-4 text-[#C3A46B]" />
            <span>Clerk Configuration Notice</span>
          </div>
          <p className="text-[11px] text-[#88847D] leading-relaxed">
            Add your <code className="bg-white px-1 py-0.5 border border-[#111111]/10 text-[#111111]">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> in <code className="bg-white px-1 py-0.5 border border-[#111111]/10 text-[#111111]">.env.local</code> to connect live authentication.
          </p>
        </div>
      )}

      {/* Error message alert */}
      {errorMessage && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50/80 p-3.5 text-xs text-red-700 flex items-start gap-2.5 animate-in fade-in duration-200"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span className="leading-relaxed">{errorMessage}</span>
        </div>
      )}

      {/* Social OAuth Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleOAuth("oauth_google")}
          disabled={loading || Boolean(oauthLoading)}
          className="group relative flex h-12 items-center justify-center gap-2.5 border border-[#111111]/15 bg-white px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] transition-all duration-300 hover:border-[#C3A46B] hover:bg-[#F8F5F0]/60 hover:text-[#111111] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Sign in with Google"
        >
          {oauthLoading === "google" ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#C3A46B]" />
          ) : (
            <GoogleIcon className="w-4 h-4 transition-transform group-hover:scale-105" />
          )}
          <span>Google</span>
        </button>

        <button
          type="button"
          onClick={() => handleOAuth("oauth_github")}
          disabled={loading || Boolean(oauthLoading)}
          className="group relative flex h-12 items-center justify-center gap-2.5 border border-[#111111]/15 bg-white px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] transition-all duration-300 hover:border-[#C3A46B] hover:bg-[#F8F5F0]/60 hover:text-[#111111] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Sign in with GitHub"
        >
          {oauthLoading === "github" ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#C3A46B]" />
          ) : (
            <GitHubIcon className="w-4 h-4 text-[#111111] transition-transform group-hover:scale-105" />
          )}
          <span>GitHub</span>
        </button>
      </div>

      {/* Luxury Divider */}
      <div className="relative my-4 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#111111]/10" />
        </div>
        <div className="relative bg-white px-4">
          <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#88847D]">
            or sign in with email
          </span>
        </div>
      </div>

      {/* Email + Password Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Field */}
        <div>
          <label
            htmlFor="login-email"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patron@aurelle.com"
            disabled={loading || Boolean(oauthLoading)}
            className="w-full border border-[#111111]/20 bg-[#F8F5F0]/40 px-4 py-3 text-sm text-[#111111] placeholder-[#88847D]/60 transition-colors duration-200 focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B] disabled:opacity-50"
          />
        </div>

        {/* Password Field */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111]"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-[11px] text-[#C3A46B] hover:text-[#111111] transition-colors tracking-wide font-medium"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              disabled={loading || Boolean(oauthLoading)}
              className="w-full border border-[#111111]/20 bg-[#F8F5F0]/40 px-4 py-3 pr-11 text-sm text-[#111111] placeholder-[#88847D]/60 transition-colors duration-200 focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B] disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#88847D] hover:text-[#111111] transition-colors p-1"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || Boolean(oauthLoading)}
          className="group relative mt-2 flex w-full items-center justify-center gap-2 bg-[#111111] py-4 px-6 text-xs font-semibold uppercase tracking-[0.25em] text-[#F8F5F0] transition-all duration-300 hover:bg-[#C3A46B] hover:text-[#111111] disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Authenticating...</span>
            </>
          ) : (
            <>
              <span>Sign In to Atelier</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
