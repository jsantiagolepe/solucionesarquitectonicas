import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Pruebas de la lógica pura (lib/ y data/): sin navegador ni servidor.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  test: {
    environment: "node",
    include: ["{lib,data,app,components}/**/*.test.ts"],
  },
});
