import type {MetadataRoute} from 'next';
// Pages read books, posts, reviews and prices from these four public addresses in the browser. Blocking them
// made Google see "Post not found" and empty book pages, so they are allowed. Everything else under /api stays blocked.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: ['/', '/api/blog', '/api/catalogue', '/api/reviews', '/api/geo'], disallow: ['/workspace', '/admin', '/api', '/account', '/login', '/signup', '/forgot-password', '/reset-password', '/verify-email', '/staff-login', '/checkout', '/cart', '/order-received', '/purchases'] },
    ],
    sitemap: 'https://openshelfpress.com/sitemap.xml',
    host: 'https://openshelfpress.com',
  };
}
