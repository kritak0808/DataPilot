/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    "@datapilot/types",
    "@datapilot/constants",
    "@datapilot/utils",
    "@datapilot/ui"
  ],
};

module.exports = nextConfig;
