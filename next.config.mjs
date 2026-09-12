/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: "/artist-finder",
        destination: "/dashboard",
        permanent: true,
      },
      {
        source: "/artist-finder/:path*",
        destination: "/dashboard/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
