import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    cpus: 1,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  webpack: (config) => {
    config.parallelism = 1;
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "png.pngtree.com",
        // pathname: "/png-vector/**",   // optional: uncomment if you want to restrict
      },
      {
        protocol: "https",
        hostname: "img.freepik.com",
      },
      {
        protocol: "https",
        hostname: "thumbs.dreamstime.com",
      },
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
        hostname: "cdn.thewirecutter.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "m.media-amazon.com", // for the gaming console image
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
      // Optional: add more if you plan to use other sources later
      // {
      //   protocol: "https",
      //   hostname: "images.unsplash.com",
      // },
    ],
  },
};

export default nextConfig;
