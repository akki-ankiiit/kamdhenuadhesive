import type { NextConfig } from "next";
import { readdirSync, existsSync } from "node:fs";
import { networkInterfaces } from "node:os";

const models = readdirSync("public", { recursive: true, encoding: "utf8" })
  .filter(
    (file) =>
      !file.startsWith("models/mobile-van/") &&
      file.endsWith(".glb") &&
      existsSync(`public/${file}.br`),
  )
  .map((file) => "/" + encodeURI(file));
const has = [
  {
    type: "header" as const,
    key: "accept-encoding",
    value: "(?:.*,[ ]*)?br(?:[ ]*,.*)?",
  },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  async headers() {
    const cache = {
      key: "Cache-Control",
      value: "public, max-age=86400, stale-while-revalidate=604800",
    };
    const media = [
      "/images/:path*",
      "/videos/:path*",
      "/assets/:path*",
      "/models/:path*.bin",
    ].map((source) => ({ source, headers: [cache] }));
    return [
      ...media,
      ...models.flatMap((source) => [
        {
          source,
          headers: [{ key: "Vary", value: "Accept-Encoding" }, cache],
        },
        {
          source,
          has,
          headers: [
            { key: "Content-Encoding", value: "br" },
            { key: "Content-Type", value: "model/gltf-binary" },
          ],
        },
      ]),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: models.map((source) => ({
        source,
        has,
        destination: source + ".br",
      })),
    };
  },
  // Only trust addresses actually assigned to this dev host, including after DHCP changes.
  allowedDevOrigins: Object.values(networkInterfaces()).flatMap((entries) =>
    (entries ?? [])
      .filter((n) => n.family === "IPv4" && !n.internal)
      .map((n) => n.address),
  ),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
