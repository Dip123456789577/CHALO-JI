import { createFileRoute } from "@tanstack/react-router";
import { getSessionUser } from "@/lib/server/auth";
import { getClerkServerUser } from "@/lib/server/clerk";
import { json } from "@/lib/server/http";

export const Route = createFileRoute("/api/auth/me")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // 1. Check official Clerk session
        const clerkUser = await getClerkServerUser(request);
        if (clerkUser) {
          return json({
            user: {
              id: clerkUser.id,
              email: clerkUser.emailAddresses[0]?.emailAddress ?? "",
              name:
                `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim() ||
                clerkUser.username ||
                "Patron",
              role: (clerkUser.publicMetadata?.["role"] as string) || "customer",
            },
            provider: "clerk",
          });
        }

        // 2. Fallback to existing session if active
        const user = await getSessionUser(request);
        if (!user) return json({ user: null }, { status: 401 });
        return json({ user, provider: "session" });
      },
    },
  },
});
