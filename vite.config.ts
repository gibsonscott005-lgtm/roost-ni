// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import path from "node:path";
import { loadEnv } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";
import { resolvePublicCloudDefines } from "./public-build-env";

// Vite bundles configuration into a temporary directory; import.meta.url is
// therefore not a reliable project root in production or managed previews.
const rootDir = process.cwd();

// Load non-VITE_ env vars into process.env for server-side code only.
// These are never added to the client define block.
export default (env: { command: "build" | "serve"; mode: string }) => {
  const loadedEnv = loadEnv(env.mode, rootDir, "");
  // Hosting-provided values take precedence over local files.
  for (const [key, value] of Object.entries(loadedEnv)) {
    process.env[key] ??= value;
  }
  return defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    server: { entry: "server" },
  },
  vite: {
    envDir: rootDir,
    // Explicit allowlist: no private credentials enter the browser bundle.
    // Every build (publish and preview alike) may lack env files, because
    // .env is not committed; fall back to the project's public (non-secret)
    // Cloud URL and publishable key so the browser can always connect.
    // Without this a preview build throws on the first Cloud call in the
    // browser and every page shows the error screen.
    define: resolvePublicCloudDefines(
      env.command === "build"
        ? {
            VITE_SUPABASE_URL: "https://vstujbraaeagtreohyvq.supabase.co",
            VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_LjlYlhNWjxwR-LzcwaAUiA_G0CeDL7v",
            // PostHog project token is a public ingest-only key; publish builds
            // may lack connector env vars, so fall back to the literal token.
            POSTHOG_API_KEY: "phc_vJpusDtntbMoMtfXU9osxJiZLfxJGmGPooPJrFvTJFYM",
            ...Object.fromEntries(Object.entries(process.env).filter(([, v]) => v)),
          }
        : process.env,
    ),
    plugins: [mcpPlugin()],
    // Pre-bundle every library the app loads up front. Without this, Vite
    // discovers router/SSR helpers on the first visit after a wake-up, pauses
    // requests to re-bundle and force-reloads the page ("This page didn't load").
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-dom/client",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-router",
        "@tanstack/react-router > @tanstack/react-store",
        "@tanstack/router-core",
        "@tanstack/router-core/isServer",
        "@tanstack/router-core/ssr/client",
        "@tanstack/router-core/ssr/server",
        "@tanstack/history",
        "@tanstack/react-query",
        "seroval",
        "h3-v2",
        "@supabase/supabase-js",
        "posthog-js",
        "sonner",
        "lucide-react",
        "clsx",
        "tailwind-merge",
        "class-variance-authority",
        "zod",
        "date-fns",
        "react-day-picker",
        "@radix-ui/react-alert-dialog",
        "@radix-ui/react-dialog",
        "@radix-ui/react-popover",
        "@radix-ui/react-slot",
        "@radix-ui/react-tabs",
        "@lovable.dev/mcp-js",
        "@lovable.dev/mcp-js/stacks/tanstack",
        "@lovable.dev/email-js",
        "@react-email/components",
        "@react-email/render",
        // Server-only libraries (AI SDK, cheerio) are deliberately excluded:
        // the browser never loads them, and pre-bundling them slowed every wake-up.
      ],
    },
    // Pre-transform the entry pages when the preview wakes so the first
    // visit (or a Retry after a cold start) does not wait on compilation.
    server: {
      warmup: {
        clientFiles: ["./src/routes/__root.tsx", "./src/routes/index.tsx", "./src/router.tsx"],
        ssrFiles: ["./src/server.ts", "./src/routes/__root.tsx", "./src/routes/index.tsx"],
      },
    },
    resolve: {
      alias: {
        // Only legacy email-renderer paths need aliases. A bare `entities`
        // alias would hijack modern subpaths and bypass nested package exports.
        "entities/lib/decode.js": path.resolve(rootDir, "node_modules/entities/lib/decode.js"),
        "entities/lib/encode.js": path.resolve(rootDir, "node_modules/entities/lib/encode.js"),
      },
    },
  },
  })(env);
};
