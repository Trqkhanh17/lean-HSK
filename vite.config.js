import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
export default defineConfig({
  base: "./",
  // Tách dữ liệu bài học để trình duyệt có thể dùng lại khi chỉ đổi giao diện.
  build: {
    rollupOptions: {
      output: {
        manualChunks: { course: ["./src/data/course.json"] },
      },
    },
  },
  plugins: [
    react(),
    {
      name: "local-originals",
      configureServer(server) {
        const dir = ".local/";
        if (!fs.existsSync(dir + "sources.json")) return;
        const sources = JSON.parse(
          fs.readFileSync(dir + "sources.json", "utf8"),
        );
        server.middlewares.use("/originals", (req, res, next) => {
          const id = req.url.slice(1);
          if (id === "list") {
            res.setHeader("Content-Type", "application/json");
            return res.end(JSON.stringify(sources));
          }
          if (!/^\d+$/.test(id) || !sources.files[id]) return next();
          const name = sources.files[id];
          res.setHeader(
            "Content-Type",
            name.endsWith(".jpg") ? "image/jpeg" : "application/octet-stream",
          );
          res.setHeader(
            "Content-Disposition",
            (name.endsWith(".jpg") ? "inline" : "attachment") +
              "; filename*=UTF-8''" +
              encodeURIComponent(name),
          );
          fs.createReadStream(dir + id)
            .on("error", () => res.end())
            .pipe(res);
        });
      },
    },
  ],
  server: {
    fs: { deny: ["**/.local/**", "**/.git/**", "**/.env*", "**/*.{crt,pem}"] },
  },
});
