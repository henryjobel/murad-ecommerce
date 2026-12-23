/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'images.pexels.com' },
    ],
  },
  async headers() {
    return [{
      source: '/((?!_next/static|_next/image|favicon.ico).*)',
      headers: [{ key: 'Cache-Control', value: 'no-cache, must-revalidate' }],
    }];
  },
};
export default nextConfig;
