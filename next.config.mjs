/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
        hostname: "media-production.lp-cdn.com",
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
  headers: () => [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'X-Domain',
          value: 'marcus-skendarian-realestate.local',
        },
      ],
    },
  ],
};

module.exports = nextConfig;