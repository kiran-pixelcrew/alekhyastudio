import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: {
    // Video uploads go through middleware/proxy; default 10MB truncates FormData.
    proxyClientMaxBodySize: "200mb",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/invitations", destination: "/videography", permanent: true },
      { source: "/arts-crafts", destination: "/videography", permanent: true },
      { source: "/design", destination: "/videography", permanent: true },
      { source: "/design-studio", destination: "/videography", permanent: true },
      { source: "/web", destination: "/websites", permanent: true },
      { source: "/branding", destination: "/services", permanent: true },
      { source: "/marketing", destination: "/services", permanent: true },
      { source: "/creative", destination: "/videography", permanent: true },
      { source: "/work", destination: "/#work", permanent: true },
      { source: "/our-work", destination: "/#work", permanent: true },
    ];
  },
};

export default nextConfig;
