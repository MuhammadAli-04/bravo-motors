import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const config: NextConfig = {
  /** Dev only: lets the page run its scripts when opened as 127.0.0.1 instead of localhost. */
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85],
    deviceSizes: [390, 640, 768, 1024, 1440, 1920],
    remotePatterns: [
      ...(supabaseHost ? [{ protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] : []),
      // The hero's stand-in car until public/hero/suv.png is saved locally (components/home/Hero.tsx).
      { protocol: "https" as const, hostname: "cdn.pixabay.com", pathname: "/photo/2026/01/23/16/43/**" },
    ],
  },
  experimental: { optimizePackageImports: ["motion", "gsap"] },
  async redirects() {
    return [{ source: "/sold", destination: "/cars", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
