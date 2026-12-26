import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// iphone-react-viewer loads its images with require(), which only webpack
// understands, so look them up with import.meta.glob instead
const requireImages = {
  name: "iphone-react-viewer-images",
  enforce: "pre",
  transform(code, id) {
    if (!id.includes("node_modules/iphone-react-viewer/")) return null;
    return {
      code:
        'const images = import.meta.glob("./assets/devices/**/*.png", { eager: true, import: "default", exhaustive: true });\n' +
        code.replaceAll("require(", "((path) => images[path])("),
      map: null
    };
  }
};

export default defineConfig({
  plugins: [requireImages, react()],
  optimizeDeps: { exclude: ["iphone-react-viewer"] },
  envPrefix: "REACT_APP_",
  server: { port: 3000 },
  build: {
    outDir: "build",
    // Keep images as files: some are used in CSS in ways inlined ones would break
    assetsInlineLimit: 0,
    // Same file layout as Create React App, which server rules may rely on
    rollupOptions: {
      output: {
        entryFileNames: "static/js/main.[hash].js",
        chunkFileNames: "static/js/[name].[hash].js",
        assetFileNames: ({ names }) =>
          names?.[0]?.endsWith(".css")
            ? "static/css/[name].[hash][extname]"
            : "static/media/[name].[hash][extname]"
      }
    },
    // Same reach as before, so older phones and wall screens keep working
    target: ["es2017", "chrome64", "safari12"]
  }
});
