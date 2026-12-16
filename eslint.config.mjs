import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

// Dependencies flow one way: app -> routes -> models -> infra.
function forbidLayers(folder, layers) {
  const group = layers.flatMap((layer) => [`${layer}/*`, `**/${layer}/*`]);
  const message = `${folder}/ cannot import from: ${layers.join(", ")}.`;
  return {
    files: [`${folder}/**/*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ group, message }] }],
    },
  };
}

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  forbidLayers("infra", ["app", "routes", "models", "interface"]),
  forbidLayers("models", ["app", "routes", "interface"]),
  forbidLayers("routes", ["app", "interface"]),
  forbidLayers("interface", ["app", "routes", "infra"]),
  globalIgnores([".next/**", ".next-test/**", "next-env.d.ts"]),
]);
