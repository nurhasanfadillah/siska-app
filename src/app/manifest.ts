import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'SISKA - Smart Intelligent System Keuangan Asisten',
        short_name: 'SISKA',
        description: 'Futuristic Business Financial Management Platform',
        start_url: '/',
        display: 'standalone',
        background_color: '#0a0a0c',
        theme_color: '#007aff',
        icons: [
            {
                src: '/icons/icon-192x192.png',
                sizes: '192x192',
                type: 'image/png',
                purpose: 'maskable',
            },
            {
                src: '/icons/icon-512x512.png',
                sizes: '512x512',
                type: 'image/png',
            },
        ],
    };
}
