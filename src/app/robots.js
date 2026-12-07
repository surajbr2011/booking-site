export const dynamic = "force-static";

export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/account/', '/login/'],
    },
    sitemap: 'https://exoticaagonda.com/sitemap.xml',
  }
}
