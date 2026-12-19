import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig({
  // Expose both Vite and Next-style public env vars (e.g. Google Maps key)
  envPrefix: ["VITE_", "NEXT_PUBLIC_"],
  plugins: [
    react(),
    svgr({
      configFile: false,
      svgrOptions: {
        icon: true,
        exportType: "named",
        namedExport: "ReactComponent",
      },
    }),
  ],
  server: {
    port: 3000
  },
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": "/src", // Vite resolves from project root
    },
  },
});
