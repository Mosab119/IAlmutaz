/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  generateRobotsTxt: false,
  exclude: ['/admin', '/admin/*', '/*/admin', '/*/admin/*', '/*/login', '/api/*'],
  alternateRefs: [
    { href: (process.env.NEXT_PUBLIC_SITE_URL || '') + '/en', hreflang: 'en' },
    { href: (process.env.NEXT_PUBLIC_SITE_URL || '') + '/ar', hreflang: 'ar' },
  ],
};
