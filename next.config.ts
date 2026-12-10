import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  async redirects() {
    return [
      {
        source: "/guides/wordpress-vs-shopify-vs-nextjs-australia",
        destination: "/guides/wordpress-vs-shopify-vs-custom-website-australia",
        permanent: true,
      },
      // Service pages were renamed: the built-website pages took the new names.
      {
        source: "/services/web-development/:path*",
        destination: "/services/web-design/:path*",
        permanent: true,
      },
      {
        source: "/services/business-web-solutions/:path*",
        destination: "/services/website-development/:path*",
        permanent: true,
      },
      // Only Melbourne has city pages. Every other city URL goes to the page that still exists.
      {
        source: "/services/:service/:city(sydney|brisbane|perth|adelaide|canberra|gold-coast|hobart)",
        destination: "/services/:service",
        permanent: true,
      },
      {
        source: "/locations/:city(sydney|brisbane|perth|adelaide|canberra|gold-coast|hobart)",
        destination: "/",
        permanent: true,
      },
      // Cloud hosting service was removed.
      {
        source: "/services/cloud-devops/:path*",
        destination: "/services/web-design",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "*.railway.app",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "4001",
      },
    ],
  },
};

export default nextConfig;
