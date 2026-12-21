import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    // domain/ é puro: não conhece React, Next, features, app nem lib.
    files: ["src/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["react", "react-dom", "next", "next/*"],
              message: "domain/ não importa framework.",
            },
            {
              group: ["@/features/*", "@/app/*", "@/lib/*"],
              message: "domain/ não importa camadas externas.",
            },
            { group: ["../*"], message: "Use caminhos dentro de domain/ sem sair dele." },
          ],
        },
      ],
      "no-restricted-globals": ["error", "window", "document", "localStorage", "crypto"],
      "no-restricted-properties": [
        "error",
        {
          object: "Math",
          property: "random",
          message: "Proibido Math.random no sorteio.",
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
