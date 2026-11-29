import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { isClerkConfigured, getClerkPublishableKey } from "@/lib/clerk";

describe("Authentication Routes & Clerk Configuration", () => {
  const router = createRouter({
    routeTree,
    context: { queryClient: new QueryClient() },
  });

  it("registers /login route correctly", () => {
    const matches = router.matchRoutes("/login");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.some((m) => m.routeId.includes("login"))).toBe(true);
  });

  it("registers /sign-up route correctly", () => {
    const matches = router.matchRoutes("/sign-up");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.some((m) => m.routeId.includes("sign-up"))).toBe(true);
  });

  it("registers /forgot-password route correctly", () => {
    const matches = router.matchRoutes("/forgot-password");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.some((m) => m.routeId.includes("forgot-password"))).toBe(true);
  });

  it("registers /sso-callback route correctly", () => {
    const matches = router.matchRoutes("/sso-callback");
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.some((m) => m.routeId.includes("sso-callback"))).toBe(true);
  });

  it("safely handles unconfigured Clerk keys without throwing", () => {
    expect(typeof isClerkConfigured()).toBe("boolean");
    expect(typeof getClerkPublishableKey()).toBe("string");
  });
});
