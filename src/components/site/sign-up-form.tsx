import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useSignUp } from "@clerk/tanstack-start";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowRight,
  MailCheck,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { GoogleIcon, GitHubIcon } from "./auth-icons";
import { isClerkConfigured } from "@/lib/clerk";

interface SignUpFormProps {
  redirectUrl?: string;
}

export function SignUpForm({ redirectUrl = "/account" }: SignUpFormProps) {
  const navigate = useNavigate();
  const { isLoaded, signUp, setActive } = useSignUp();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Verification state
  const [verifying, setVerifying] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [resending, setResending] = useState(false);

  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "github" | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const clerkReady = isClerkConfigured();

  // Social OAuth
  const handleOAuth = async (provider: "oauth_google" | "oauth_github") => {
    if (!clerkReady) {
      toast.info("Clerk Keys Required", {
        description:
          "Configure NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in .env.local to activate live OAuth registration.",
      });
      return;
    }

    if (!isLoaded || !signUp) return;

    setErrorMessage("");
    setOauthLoading(provider === "oauth_google" ? "google" : "github");

    try {
      await signUp.authenticateWithRedirect({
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
        "Social registration could not be completed. Please try again.";
      setErrorMessage(message);
      toast.error("Registration failed", { description: message });
    }
  };

  // Step 1: Submit Details & Request Email Verification
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Please complete all required fields.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters in length.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please ensure both match.");
      return;
    }

    if (!clerkReady) {
      toast.info("Clerk Setup Notice", {
        description:
          "Please configure your NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in .env.local to activate user registration.",
      });
      return;
    }

    if (!isLoaded || !signUp) return;

    setLoading(true);

    try {
      await signUp.create({
        emailAddress: email.trim().toLowerCase(),
        password,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
      });

      // Send the email verification code
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setVerifying(true);
      toast.info("Verification code sent", {
        description: `We've sent a 6-digit confirmation code to ${email}.`,
      });
    } catch (err: unknown) {
      const message =
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.longMessage ||
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.message ||
        "Unable to create account. An account with this email may already exist.";
      setErrorMessage(message);
      toast.error("Sign up failed", { description: message });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify Code & Finalize Session
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!verificationCode.trim()) {
      setErrorMessage("Please enter the verification code sent to your email.");
      return;
    }

    if (!isLoaded || !signUp) return;

    setLoading(true);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code: verificationCode.trim(),
      });

      if (completeSignUp.status === "complete") {
        await setActive({ session: completeSignUp.createdSessionId });
        toast.success("Welcome to Aurelle", {
          description: "Your atelier account is now active.",
        });
        navigate({ to: redirectUrl });
      } else {
        console.warn("SignUp status after verify:", completeSignUp);
        setErrorMessage("Additional verification is required to complete signup.");
      }
    } catch (err: unknown) {
      const message =
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.longMessage ||
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.message ||
        "Invalid or expired verification code. Please check and try again.";
      setErrorMessage(message);
      toast.error("Verification failed", { description: message });
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!isLoaded || !signUp || resending) return;
    setResending(true);
    try {
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      toast.success("New code sent", {
        description: `A fresh code has been sent to ${email}.`,
      });
    } catch {
      toast.error("Failed to resend code. Please try again shortly.");
    } finally {
      setResending(false);
    }
  };

  // Render Verification View
  if (verifying) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#C3A46B]/15 text-[#C3A46B]">
            <MailCheck className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl text-[#111111]">Verify Your Email</h2>
          <p className="mt-2 text-xs text-[#88847D] leading-relaxed">
            We sent a verification code to{" "}
            <span className="font-medium text-[#111111]">{email}</span>. Please enter the
            code below to activate your account.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="border border-red-200 bg-red-50/80 p-3.5 text-xs text-red-700 flex items-start gap-2.5 animate-in fade-in"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label
              htmlFor="verification-code"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
            >
              Verification Code
            </label>
            <input
              id="verification-code"
              type="text"
              inputMode="numeric"
              required
              autoFocus
              maxLength={8}
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="e.g. 123456"
              className="w-full text-center tracking-[0.3em] font-mono text-lg border border-[#111111]/20 bg-[#F8F5F0]/50 px-4 py-3.5 text-[#111111] focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative mt-2 flex w-full items-center justify-center gap-2 bg-[#111111] py-4 px-6 text-xs font-semibold uppercase tracking-[0.25em] text-[#F8F5F0] transition-all duration-300 hover:bg-[#C3A46B] hover:text-[#111111] disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#C3A46B] group-hover:text-[#111111]" />
                <span>Verify & Activate Account</span>
              </>
            )}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-[#88847D] pt-2">
          <button
            type="button"
            onClick={handleResendCode}
            disabled={resending}
            className="inline-flex items-center gap-1.5 hover:text-[#C3A46B] transition-colors font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`} />
            <span>Resend code</span>
          </button>
          <button
            type="button"
            onClick={() => setVerifying(false)}
            className="hover:text-[#111111] underline transition-colors"
          >
            Change email
          </button>
        </div>
      </div>
    );
  }

  // Render Registration Form
  return (
    <div className="space-y-6">
      {/* Missing configuration advisory */}
      {!clerkReady && (
        <div className="border border-[#C3A46B]/40 bg-[#F8F5F0] p-4 text-xs text-[#111111] space-y-1">
          <div className="flex items-center gap-2 font-semibold text-[#8C6D34]">
            <AlertCircle className="w-4 h-4 text-[#C3A46B]" />
            <span>Clerk Configuration Notice</span>
          </div>
          <p className="text-[11px] text-[#88847D] leading-relaxed">
            Add your <code className="bg-white px-1 py-0.5 border border-[#111111]/10 text-[#111111]">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> in <code className="bg-white px-1 py-0.5 border border-[#111111]/10 text-[#111111]">.env.local</code> to enable real user registration.
          </p>
        </div>
      )}

      {/* Error alert */}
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
          className="group relative flex h-12 items-center justify-center gap-2.5 border border-[#111111]/15 bg-white px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] transition-all duration-300 hover:border-[#C3A46B] hover:bg-[#F8F5F0]/60 hover:text-[#111111] disabled:opacity-50 cursor-pointer"
          aria-label="Sign up with Google"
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
          className="group relative flex h-12 items-center justify-center gap-2.5 border border-[#111111]/15 bg-white px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] transition-all duration-300 hover:border-[#C3A46B] hover:bg-[#F8F5F0]/60 hover:text-[#111111] disabled:opacity-50 cursor-pointer"
          aria-label="Sign up with GitHub"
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
            or register with email
          </span>
        </div>
      </div>

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="first-name"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
            >
              First Name
            </label>
            <input
              id="first-name"
              type="text"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Aria"
              disabled={loading || Boolean(oauthLoading)}
              className="w-full border border-[#111111]/20 bg-[#F8F5F0]/40 px-4 py-3 text-sm text-[#111111] placeholder-[#88847D]/60 transition-colors focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B]"
            />
          </div>
          <div>
            <label
              htmlFor="last-name"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
            >
              Last Name
            </label>
            <input
              id="last-name"
              type="text"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Devi"
              disabled={loading || Boolean(oauthLoading)}
              className="w-full border border-[#111111]/20 bg-[#F8F5F0]/40 px-4 py-3 text-sm text-[#111111] placeholder-[#88847D]/60 transition-colors focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B]"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="signup-email"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
          >
            Email Address
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patron@aurelle.com"
            disabled={loading || Boolean(oauthLoading)}
            className="w-full border border-[#111111]/20 bg-[#F8F5F0]/40 px-4 py-3 text-sm text-[#111111] placeholder-[#88847D]/60 transition-colors focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B]"
          />
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="signup-password"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              disabled={loading || Boolean(oauthLoading)}
              className="w-full border border-[#111111]/20 bg-[#F8F5F0]/40 px-4 py-3 pr-11 text-sm text-[#111111] placeholder-[#88847D]/60 transition-colors focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#88847D] hover:text-[#111111] p-1"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="confirm-password"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
          >
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              disabled={loading || Boolean(oauthLoading)}
              className="w-full border border-[#111111]/20 bg-[#F8F5F0]/40 px-4 py-3 pr-11 text-sm text-[#111111] placeholder-[#88847D]/60 transition-colors focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B]"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#88847D] hover:text-[#111111] p-1"
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || Boolean(oauthLoading)}
          className="group relative mt-2 flex w-full items-center justify-center gap-2 bg-[#111111] py-4 px-6 text-xs font-semibold uppercase tracking-[0.25em] text-[#F8F5F0] transition-all duration-300 hover:bg-[#C3A46B] hover:text-[#111111] disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating Atelier Account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
