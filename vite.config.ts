import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

export default defineConfig(({ command }) => ({
  css: { transformer: "lightningcss" },
  envPrefix: ["VITE_", "NEXT_PUBLIC_"],
  define: {
    "process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY": JSON.stringify(
      process.env["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"] ||
        process.env["VITE_CLERK_PUBLISHABLE_KEY"] ||
        "",
    ),
    "process.env.CLERK_SECRET_KEY": JSON.stringify(
      process.env["CLERK_SECRET_KEY"] || "",
    ),
  },
  resolve: {
    tsconfigPaths: true,
    alias: { "@": `${process.cwd()}/src` },
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
    ],
    ignoreOutdatedRequests: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      importProtection: {
        behavior: "error",
        client: {
          files: ["**/server/**"],
          specifiers: ["server-only"],
        },
      },
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      server: { entry: "server" },
    }),
    ...(command === "build"
      ? [
          nitro({
            // Vercel sets VERCEL=1 during builds; its preset emits .vercel/output
            // (Build Output API). Everywhere else we target Cloudflare Workers.
            preset: process.env["VERCEL"] ? "vercel" : "cloudflare-module",
            ...(process.env["VERCEL"]
              ? {}
              : { cloudflare: { nodeCompat: true, deployConfig: true } }),
          }),
        ]
      : []),
    viteReact(),
  ],
}));
