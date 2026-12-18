/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }] },
  compress: true,
  async redirects() {
    return [
      { source: "/stores", destination: "/shops", permanent: true },
      { source: "/stores/:path*", destination: "/shops", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
};

export default nextConfig;
