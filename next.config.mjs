/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["192.168.222.19"],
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
