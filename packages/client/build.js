import { build } from "vite";
import react from "@vitejs/plugin-react";

try {
  console.log("🚀 Starting custom build...");

  await build({
    plugins: [react()],
    base: "/TGassistant/",
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
  });

  console.log("✅ Build completed successfully!");
  console.log("📁 Output: dist/ folder");
} catch (error) {
  console.error("❌ Build failed:", error.message);
}
