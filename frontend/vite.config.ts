/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(({ mode }) => {
  const apiUrl = loadEnv(mode, __dirname).VITE_BRAWLGPT_API_URL;
  // Mejor no arrancar ni compilar que publicar una web que no llega a la API.
  if (!apiUrl && mode !== "test") {
    throw new Error("Falta VITE_BRAWLGPT_API_URL (mira .env.example).");
  }

  return {
    server: {
      host: "::",
      port: 8080,
      // En desarrollo la API se llama a través de Vite. Así funciona desde
      // cualquier dirección (127.0.0.1, el móvil, otro puerto) sin tocar CORS.
      proxy: {
        "/api": {
          target: apiUrl,
          changeOrigin: true,
          rewrite: (url) => url.replace(/^\/api/, ""),
        },
      },
    },
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      sourcemap: true,
      chunkSizeWarningLimit: 800,
    },
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      restoreMocks: true,
      unstubGlobals: true,
      unstubEnvs: true,
    },
  };
});
