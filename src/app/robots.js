export const dynamic = "force-static";

export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/booking/', '/__forms.html'],
    },
    sitemap: 'https://exoticaagonda.com/sitemap.xml',
  }
}
