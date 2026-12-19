import { readFileSync } from "node:fs";
import autoprefixer from "autoprefixer";
import { defineConfig } from "vite";

const blog = process.env.BLOG_ORIGIN ? new URL(process.env.BLOG_ORIGIN) : undefined;
if (blog && blog.protocol !== "https:") throw new Error("BLOG_ORIGIN must use HTTPS");

export default defineConfig({
  plugins: [
    {
      name: "hatena-theme-header",
      apply: "build",
      enforce: "post",
      generateBundle(_, bundle) {
        // CSS の圧縮で削除される、はてな用のテーマ情報を先頭に戻す。
        const css = bundle["style.css"];
        if (css?.type !== "asset" || typeof css.source !== "string") throw new Error("style.css was not generated");
        const info = readFileSync("src/_info.scss", "utf8").trim();
        if (!css.source.includes("Theme: MATCHA24")) {
          css.source = info + "\n" + css.source;
        }
      },
    },
  ],
  server: {
    host: "localhost",
    cors: blog ? { origin: blog.origin } : false,
    headers: {
      "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ws://localhost:*; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  },
  build: {
    rolldownOptions: {
      input: ["src/style.scss"],
      output: {
        assetFileNames: "[name][extname]",
      },
    },
    outDir: "build",
    cssMinify: true,
  },
  css: {
    postcss: {
      plugins: [autoprefixer()],
    },
  },
});
