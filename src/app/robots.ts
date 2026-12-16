import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard/', '/creators/', '/calendar/', '/tasks/', '/settings/', '/api/'],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: ['/dashboard/', '/creators/', '/calendar/', '/tasks/', '/settings/', '/api/'],
      },
    ],
    sitemap: 'https://zylerio.vercel.app/sitemap.xml',
  };
}
