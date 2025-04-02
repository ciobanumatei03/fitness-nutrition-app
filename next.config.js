/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    config.module.rules.push({
      test: /\.html$/,
      include: /node_modules/,
      type: "asset/resource",
    });
    return config;
  },
};

module.exports = nextConfig;
