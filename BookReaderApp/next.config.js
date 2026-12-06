/** @type {import("next").NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
    loader: "custom",
    loaderFile: "./app/lib/imageLoader.js",
  },
  generateEtags: false,
  experimental: {
    staleTimes: {
      dynamic: 0,
      static: 30,
    },
  },
};

module.exports = nextConfig;
