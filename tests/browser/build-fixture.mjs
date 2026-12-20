import { build } from "esbuild";
import { resolve } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("node_modules/.cache/peralta", { recursive: true });
const result = await build({
  entryPoints: ["tests/browser/fixture.tsx"],
  bundle: true,
  write: false,
  format: "esm",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"development"' },
  alias: {
    "@/features/classes/academic-actions": resolve("tests/browser/fixture-actions.ts"),
    "@/features/auth/actions": resolve("tests/browser/fixture-actions.ts"),
    "@/features/auth/auth-context": resolve("tests/browser/fixture-auth.ts"),
    "@/shared/supabase/client": resolve("tests/browser/fixture-db.ts"),
    "@/shared/hooks/use-resource": resolve("tests/browser/fixture-navigation.ts"),
    "@/styles/globals.css": resolve("tests/browser/fixture-style.ts"),
    "@/styles/portal-hub.css": resolve("tests/browser/fixture-style.ts"),
    "@/styles/discipline-picker.css": resolve("tests/browser/fixture-style.ts"),
  },
  logLevel: "error",
});

writeFileSync("node_modules/.cache/peralta/fixture.js",result.outputFiles[0].text);
