# The Exotica Agonda — upload to MilesWeb

The site is plain HTML/CSS/JS plus one PHP file (`contact.php`) that emails enquiries.
Bookings go to LetsBook (https://letsbook.me/booking/666272). No database is needed.

## 1. Upload
1. MilesWeb cPanel → **File Manager** → `public_html`.
2. Back up and remove the old site files from `public_html`.
3. Upload `exotica-milesweb.zip`, right-click → **Extract**, then move everything inside the extracted
   `public_html` folder into `public_html` (so `public_html/index.html` exists).
4. File Manager → Settings → **Show hidden files**, and check `.htaccess` is in `public_html`.

## 2. Domain & SSL
1. cPanel → **SSL/TLS Status** → run AutoSSL for `theexoticaagonda.in` and `www.theexoticaagonda.in`.
2. Open https://theexoticaagonda.in — `http://` and `www.` redirect to it automatically.
   (Using a different domain? Edit the domain in `.htaccess`, `contact.php`, and `src/lib/site.jsx`, then rebuild.)

## 3. Contact form email
1. cPanel → **Email Accounts** → create `info@theexoticaagonda.in` (enquiries are sent from and delivered to this mailbox).
2. cPanel → **Email Deliverability** → fix any SPF/DKIM warnings for the domain.
3. Send a test message from https://theexoticaagonda.in/contact/ — it arrives at `info@theexoticaagonda.in`.
   (Change the address at the top of `public_html/contact.php` if needed.)

## 4. Google & Bing (SEO)
1. **Google Search Console** → add property `https://theexoticaagonda.in` → verify (DNS or HTML file).
   Submit `https://theexoticaagonda.in/sitemap.xml`.
2. **Bing Webmaster Tools** → import from Google Search Console (Bing also feeds ChatGPT search and Copilot).
3. **Google Business Profile** → claim/verify "The Exotica Agonda" with the same name, address and phone
   as the website: Val 101/5, Agonda Beach Road, Agonda, Goa 403702 · +91-8088369946. Add photos and the
   website + booking link. This is the biggest factor for "resort in Agonda" searches on Google Maps.
4. Test structured data: https://search.google.com/test/rich-results with the home page and a room page.

## What's included for SEO / AI search (AEO/GEO)
- Unique title, description and canonical URL on every page; Open Graph + Twitter cards with a share image.
- Structured data (JSON-LD): Resort (address, phone, amenities, rooms, booking action), WebSite,
  HotelRoom on room pages, BreadcrumbList, and FAQPage (the FAQ section on the home page).
- `sitemap.xml`, `robots.txt` (search engines and AI crawlers — GPTBot, ClaudeBot, PerplexityBot,
  Google-Extended — allowed), and `llms.txt` (plain summary for AI assistants).
- One H1 per page, descriptive image alt text, fast static pages, compressed WebP images, browser caching.

## Updating later
On a computer with Node 18+: `npm ci && npm run build:milesweb` → upload the new `dist/public_html` contents.
