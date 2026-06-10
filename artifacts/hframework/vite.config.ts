import { defineConfig } from "vite";
import path from "path";

const rawPort = process.env.PORT;
if (!rawPort) throw new Error("PORT environment variable is required but was not provided.");
const port = Number(rawPort);
if (Number.isNaN(port) || port <= 0) throw new Error(`Invalid PORT value: "${rawPort}"`);

const basePath = process.env.BASE_PATH;
if (!basePath) throw new Error("BASE_PATH environment variable is required but was not provided.");

export default defineConfig({
  base: basePath,
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, "index.html"),
        gettingStarted: path.resolve(import.meta.dirname, "docs/getting-started.html"),
        colors: path.resolve(import.meta.dirname, "docs/colors.html"),
        typography: path.resolve(import.meta.dirname, "docs/typography.html"),
        grid: path.resolve(import.meta.dirname, "docs/grid.html"),
        buttons: path.resolve(import.meta.dirname, "docs/buttons.html"),
        cards: path.resolve(import.meta.dirname, "docs/cards.html"),
        forms: path.resolve(import.meta.dirname, "docs/forms.html"),
        components: path.resolve(import.meta.dirname, "docs/components.html"),
        utilities: path.resolve(import.meta.dirname, "docs/utilities.html"),
      },
    },
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
