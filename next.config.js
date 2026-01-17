/** @type {import('next').NextConfig} */
const nextConfig = {
    // Disable static optimization for custom server
    output: 'standalone',

    // Allow external images
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**.googleusercontent.com',
            },
            {
                protocol: 'https',
                hostname: '**.facebook.com',
            },
            {
                protocol: 'https',
                hostname: 'profile.line-scdn.net',
            },
        ],
    },

    // Experimental features
    experimental: {
        serverActions: {
            bodySizeLimit: '2mb',
        },
    },
};

module.exports = nextConfig;
