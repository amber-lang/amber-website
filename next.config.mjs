/** @type {import('next').NextConfig} */
const nextConfig = {
    poweredByHeader: false,
    experimental: {
        inlineCss: true,
    },
    images: {
        formats: ['image/avif', 'image/webp'],
        minimumCacheTTL: 2678400,
    },
    async headers() {
        const staticCache = [
            {
                key: 'Cache-Control',
                value: 'public, max-age=31536000, stale-while-revalidate=86400',
            },
        ];
        return [
            { source: '/icons/:path*', headers: staticCache },
            { source: '/logotypes/:path*', headers: staticCache },
            { source: '/supportedby/:path*', headers: staticCache },
            { source: '/photos/:path*', headers: staticCache },
            { source: '/wallpaper.webp', headers: staticCache },
            { source: '/university-wroclaw.svg', headers: staticCache },
            { source: '/amber-logo.svg', headers: staticCache },
            { source: '/favicon.ico', headers: staticCache },
        ];
    },
};

export default nextConfig;
