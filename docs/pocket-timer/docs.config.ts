/** Configures the documentation site used by the Pocket Timer example. */

import { defineConfig } from "@fae-suite/docs";
export default defineConfig({
  title: "Pocket Timer",
  base: "/timer/",
  navigation: [
    { label: "Guide", pages: ["index", "using-the-timer"] },
    { label: "Reference", pages: ["controls", "code-block"] },
  ],
  examples: { timer: "./timer-example.ts", "code-block": "./code-block.ts" },
});
