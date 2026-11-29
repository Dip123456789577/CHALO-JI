import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, Lock } from "lucide-react";

interface AuthShellProps {
  children: ReactNode;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  footerPrompt?: ReactNode;
}

export function AuthShell({
  children,
  eyebrow = "ATELIER SALON",
  title,
  subtitle,
  footerPrompt,
}: AuthShellProps) {
  return (
    <div className="relative min-h-[calc(100vh-80px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#F8F5F0]">
      {/* Ambient luxury lighting */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-gradient-to-b from-[#C3A46B]/10 via-[#E8DFD1]/20 to-transparent blur-3xl opacity-70" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-[#C3A46B]/5 blur-2xl" />
        <div className="absolute top-1/3 left-0 h-[300px] w-[300px] rounded-full bg-[#E8DFD1]/30 blur-2xl" />
      </div>

      <div className="relative w-full max-w-[480px]">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-block group focus:outline-none"
            aria-label="AURELLE Home"
          >
            <span className="font-display text-2xl sm:text-3xl tracking-[0.35em] text-[#111111] group-hover:text-[#C3A46B] transition-colors duration-300">
              AURELLE
            </span>
          </Link>
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#88847D] mt-1 font-medium">
            Fine Jewellery
          </p>
        </div>

        {/* Auth Container Card */}
        <div className="border border-[#111111]/10 bg-white/85 backdrop-blur-md shadow-[0_20px_50px_rgba(17,17,17,0.06)] p-8 sm:p-10 transition-all">
          <div className="text-center mb-6">
            <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.28em] text-[#C3A46B] mb-2">
              {eyebrow}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl text-[#111111] tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2.5 text-xs text-[#88847D] leading-relaxed max-w-sm mx-auto font-sans">
                {subtitle}
              </p>
            )}
          </div>

          {children}

          {footerPrompt && (
            <div className="mt-8 pt-6 border-t border-[#111111]/10 text-center text-xs text-[#88847D]">
              {footerPrompt}
            </div>
          )}
        </div>

        {/* Security & Trust Footer */}
        <div className="mt-8 text-center flex flex-col items-center gap-2 text-[11px] text-[#88847D]">
          <div className="inline-flex items-center gap-1.5 font-medium tracking-wide">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C3A46B]" />
            <span>Bank-Grade Encryption</span>
            <span className="text-[#111111]/20">·</span>
            <Lock className="w-3 h-3 text-[#88847D]" />
            <span>Clerk Protected</span>
          </div>
          <p className="text-[10px] tracking-wider text-[#88847D]/80">
            By accessing Aurelle, you agree to our{" "}
            <Link to="/pages/$slug" params={{ slug: "terms" }} className="underline hover:text-[#111111]">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/pages/$slug" params={{ slug: "privacy" }} className="underline hover:text-[#111111]">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
