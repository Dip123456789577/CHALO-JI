// Server-side Clerk Authentication & Session Verification
// Ensures CLERK_SECRET_KEY is never leaked to the client and verifies sessions on the server.
import { getAuth, clerkClient } from "@clerk/tanstack-start/server";

export async function getClerkServerUser(request: Request) {
  try {
    const authState = await getAuth(request);
    if (!authState || !authState.userId) {
      return null;
    }
    const user = await clerkClient().users.getUser(authState.userId);
    return user;
  } catch (error) {
    console.error("Clerk server auth check failed:", error);
    return null;
  }
}

export async function requireClerkServerAuth(request: Request) {
  const authState = await getAuth(request);
  if (!authState || !authState.userId) {
    return new Response(JSON.stringify({ error: "Unauthorized access" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }
  return authState;
}
