import type { MetadataRoute } from 'next';
import { DEALERSHIP_CONFIG } from '@/config/dealership';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: DEALERSHIP_CONFIG.brandName,
    short_name: DEALERSHIP_CONFIG.brandName,
    description: DEALERSHIP_CONFIG.tagline,
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#0A0A0A',
    icons: [
      {
        src: '/images/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/images/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
