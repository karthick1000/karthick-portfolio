import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Unit and component tests (tests/unit). Browser flows live in tests/e2e and run with Playwright.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    restoreMocks: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      include: ["content/**/*.ts", "lib/**/*.ts", "components/**/*.tsx", "app/**/*.tsx"],
      // Excluded on purpose: these paint pixels into WebGL or a 2D canvas (the 3D dive, the laptop's screen,
      // its stickers and label, the canvas games, the footer animations). jsdom has no GPU or canvas, so line
      // coverage there would only measure mocks. They're covered by the Playwright smoke tests instead
      // (tests/e2e: the dive opens, the screen games start and close, the footers render without errors).
      exclude: [
        "lib/chip-scene.ts",
        "lib/stickers.ts",
        "lib/laptop-label.ts",
        "lib/games/**",
        "components/World.tsx",
        "components/Arcade.tsx",
        "components/FooterSignal.tsx",
        "components/RippleMark.tsx",
        // Next.js route files: thin wrappers that only compose components; covered by the e2e page loads.
        "app/**",
      ],
      thresholds: { lines: 95, statements: 95, functions: 95, branches: 90 },
    },
  },
});
