import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "waku/config";

export default defineConfig({
  unstable_adapter: "./src/adapter.ts",
  distDir: "dist/waku",
  vite: {
    plugins: [tailwindcss()],
    server: {
      port: 3000,
    },
    resolve: {
      alias: {
        // `y-monaco` imports a path that is no longer exported since monaco-editor 0.56
        "monaco-editor/esm/vs/editor/editor.api.js": "monaco-editor/editor/editor.api",
      },
      tsconfigPaths: true,
      external: ["fuma-content"],
    },
  },
});
