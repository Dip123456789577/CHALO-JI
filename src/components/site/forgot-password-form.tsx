import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useSignIn } from "@clerk/tanstack-start";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  ArrowLeft,
  MailCheck,
} from "lucide-react";
import { toast } from "sonner";
import { isClerkConfigured } from "@/lib/clerk";

export function ForgotPasswordForm() {
  const navigate = useNavigate();
  const { isLoaded, signIn, setActive } = useSignIn();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [step, setStep] = useState<"request" | "reset">("request");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const clerkReady = isClerkConfigured();

  // Step 1: Request Password Reset Code
  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim()) {
      setErrorMessage("Please enter the email address linked to your account.");
      return;
    }

    if (!clerkReady) {
      toast.info("Clerk Setup Notice", {
        description:
          "Configure NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in .env.local to activate password recovery.",
      });
      return;
    }

    if (!isLoaded || !signIn) return;

    setLoading(true);

    try {
      await signIn.create({
        strategy: "reset_password_email_code",
        identifier: email.trim().toLowerCase(),
      });
      setStep("reset");
      toast.info("Password reset code sent", {
        description: `We've sent a 6-digit recovery code to ${email}.`,
      });
    } catch (err: unknown) {
      const message =
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.longMessage ||
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.message ||
        "Could not initiate password reset. Please verify your email address.";
      setErrorMessage(message);
      toast.error("Reset request failed", { description: message });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Submit Code and New Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!code.trim() || !newPassword) {
      setErrorMessage("Please enter both the reset code and your new password.");
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please ensure both match.");
      return;
    }

    if (!isLoaded || !signIn) return;

    setLoading(true);

    try {
      const result = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code: code.trim(),
        password: newPassword,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        toast.success("Password reset successful", {
          description: "Your new password is now active.",
        });
        navigate({ to: "/account" });
      } else {
        console.warn("Reset requires further step:", result);
        setErrorMessage("Additional security verification is required for this account.");
      }
    } catch (err: unknown) {
      const message =
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.longMessage ||
        (err as { errors?: Array<{ longMessage?: string; message?: string }> })
          ?.errors?.[0]?.message ||
        "Invalid or expired recovery code. Please double-check the code and try again.";
      setErrorMessage(message);
      toast.error("Password reset failed", { description: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {errorMessage && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50/80 p-3.5 text-xs text-red-700 flex items-start gap-2.5 animate-in fade-in"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span className="leading-relaxed">{errorMessage}</span>
        </div>
      )}

      {step === "request" ? (
        <form onSubmit={handleRequestCode} className="space-y-4">
          <p className="text-xs text-[#88847D] leading-relaxed">
            Enter your account email. We will send you an authentication code to securely reset your password.
          </p>

          <div>
            <label
              htmlFor="reset-email"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
            >
              Account Email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patron@aurelle.com"
              disabled={loading}
              className="w-full border border-[#111111]/20 bg-[#F8F5F0]/40 px-4 py-3 text-sm text-[#111111] placeholder-[#88847D]/60 transition-colors focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B]"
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
                <span>Sending Code...</span>
              </>
            ) : (
              <>
                <MailCheck className="w-4 h-4 text-[#C3A46B] group-hover:text-[#111111]" />
                <span>Send Reset Code</span>
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div className="border border-[#C3A46B]/30 bg-[#F8F5F0] p-3 text-xs text-[#111111]">
            Code sent to <span className="font-semibold">{email}</span>. Check your inbox and spam folder.
          </div>

          {/* Reset Code */}
          <div>
            <label
              htmlFor="reset-code"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
            >
              6-Digit Reset Code
            </label>
            <input
              id="reset-code"
              type="text"
              inputMode="numeric"
              required
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="w-full tracking-[0.25em] font-mono text-center border border-[#111111]/20 bg-[#F8F5F0]/50 px-4 py-3 text-[#111111] focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B]"
            />
          </div>

          {/* New Password */}
          <div>
            <label
              htmlFor="new-password"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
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
              htmlFor="confirm-new-password"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] mb-1.5"
            >
              Confirm New Password
            </label>
            <input
              id="confirm-new-password"
              type={showPassword ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full border border-[#111111]/20 bg-[#F8F5F0]/40 px-4 py-3 text-sm text-[#111111] placeholder-[#88847D]/60 transition-colors focus:border-[#C3A46B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C3A46B]"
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
                <span>Updating Password...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#C3A46B] group-hover:text-[#111111]" />
                <span>Save New Password</span>
              </>
            )}
          </button>
        </form>
      )}

      <div className="pt-2 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs text-[#88847D] hover:text-[#111111] transition-colors font-medium tracking-wide"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  );
}
