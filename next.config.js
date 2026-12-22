/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: "/opengraph-image",
        destination: "/voltlab-ember-social.jpg",
        permanent: false,
      },
      {
        source: "/products/:id/opengraph-image",
        destination: "/voltlab-ember-social.jpg",
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
};

module.exports = nextConfig;
