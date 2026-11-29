import { Link, useNavigate } from "@tanstack/react-router";
import { useUser, useClerk } from "@clerk/tanstack-start";
import { User, LogOut, Package, Heart, Shield, Sparkles, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface UserNavProps {
  dark: boolean;
}

export function UserNav({ dark }: UserNavProps) {
  const navigate = useNavigate();
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out successfully", {
        description: "You have been logged out of Aurelle.",
      });
      navigate({ to: "/" });
    } catch (err) {
      console.error("Sign out error:", err);
      toast.error("Failed to sign out. Please try again.");
    }
  };

  // If auth is loaded and user is signed in
  if (isLoaded && isSignedIn && user) {
    const fullName =
      `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
      user.username ||
      "Patron";
    const email = user.primaryEmailAddress?.emailAddress ?? "";
    const initials =
      `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() ||
      fullName.slice(0, 2).toUpperCase() ||
      "A";

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              "group relative flex items-center gap-2 rounded-full p-0.5 outline-none transition-all duration-300 focus-visible:ring-1 focus-visible:ring-[#C3A46B]",
              dark ? "hover:opacity-90" : "hover:opacity-95",
            )}
            aria-label="User account menu"
          >
            {user.imageUrl ? (
              <img
                src={user.imageUrl}
                alt={fullName}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-[#C3A46B]/40 group-hover:ring-[#C3A46B]"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[10px] font-semibold text-[#F8F5F0] ring-1 ring-[#C3A46B]/40 group-hover:ring-[#C3A46B]">
                {initials}
              </div>
            )}
            <ChevronDown
              className={cn(
                "hidden h-3 w-3 transition-transform duration-200 group-data-[state=open]:rotate-180 sm:block",
                dark ? "text-[#111111]" : "text-[#F8F5F0]",
              )}
            />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="w-64 rounded-none border border-[#111111]/15 bg-[#F8F5F0]/95 p-0 backdrop-blur-md shadow-[0_20px_50px_rgba(17,17,17,0.15)]"
        >
          {/* User Identification Banner */}
          <div className="border-b border-[#111111]/10 bg-white/60 p-4">
            <div className="flex items-center gap-3">
              {user.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt={fullName}
                  className="h-10 w-10 rounded-full object-cover ring-1 ring-[#C3A46B]"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111111] font-display text-sm font-semibold text-[#F8F5F0] ring-1 ring-[#C3A46B]">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold uppercase tracking-[0.08em] text-[#111111]">
                  {fullName}
                </p>
                <p className="truncate text-[11px] text-[#88847D]">{email}</p>
                <div className="mt-1 flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#C3A46B]">
                  <Sparkles className="h-2.5 w-2.5" />
                  <span>Atelier Member</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-1.5 space-y-0.5">
            <DropdownMenuItem asChild>
              <Link
                to="/account"
                className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5 text-xs text-[#111111] hover:bg-[#E8E0D6]/40 hover:text-[#C3A46B] transition-colors focus:bg-[#E8E0D6]/40"
              >
                <User className="h-4 w-4 text-[#C3A46B]" />
                <span className="font-medium">My Account</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link
                to="/account/orders"
                className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5 text-xs text-[#111111] hover:bg-[#E8E0D6]/40 hover:text-[#C3A46B] transition-colors focus:bg-[#E8E0D6]/40"
              >
                <Package className="h-4 w-4 text-[#C3A46B]" />
                <span className="font-medium">Order History</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link
                to="/wishlist"
                className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5 text-xs text-[#111111] hover:bg-[#E8E0D6]/40 hover:text-[#C3A46B] transition-colors focus:bg-[#E8E0D6]/40"
              >
                <Heart className="h-4 w-4 text-[#C3A46B]" />
                <span className="font-medium">Saved Wishlist</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link
                to="/admin"
                className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5 text-xs text-[#111111] hover:bg-[#E8E0D6]/40 hover:text-[#C3A46B] transition-colors focus:bg-[#E8E0D6]/40"
              >
                <Shield className="h-4 w-4 text-[#88847D]" />
                <span className="font-medium text-[#88847D]">Admin Atelier</span>
              </Link>
            </DropdownMenuItem>
          </div>

          <DropdownMenuSeparator className="bg-[#111111]/10 my-0" />

          <div className="p-1.5">
            <DropdownMenuItem
              onClick={handleSignOut}
              className="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors focus:bg-red-50 focus:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="font-semibold uppercase tracking-[0.1em]">Sign Out</span>
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Logged-out state: Show Login and Sign Up buttons
  return (
    <div className="hidden sm:flex items-center gap-2.5">
      <Link
        to="/login"
        className={cn(
          "eyebrow transition-colors px-2 py-1",
          dark
            ? "text-[#111111] hover:text-[#C3A46B]"
            : "text-[#F8F5F0] hover:text-[#C3A46B]",
        )}
      >
        Sign In
      </Link>
      <Link
        to="/sign-up"
        className={cn(
          "text-[10px] uppercase tracking-[0.2em] font-semibold px-3 py-1.5 transition-all duration-300 border",
          dark
            ? "border-[#111111]/30 text-[#111111] hover:border-[#C3A46B] hover:bg-[#C3A46B] hover:text-[#111111]"
            : "border-[#F8F5F0]/40 text-[#F8F5F0] hover:border-[#C3A46B] hover:bg-[#C3A46B] hover:text-[#111111]",
        )}
      >
        Sign Up
      </Link>
    </div>
  );
}
