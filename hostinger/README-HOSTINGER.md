# Exotica Agonda — Hostinger deployment

Static website (HTML/JS from Next.js) + PHP 8 API + MySQL. Guests book and pay online with Razorpay; no WhatsApp/email step.

```
public_html/
├── index.html, booking/, room/, admin/, login/, account/ …   ← website
├── _next/, images/, videos/                                  ← assets
├── api/                                                      ← PHP API
│   ├── config.sample.php   → copy to config.php and fill in
│   ├── setup.php           → run once, then DELETE
│   └── …
└── .htaccess
database/schema.sql                                           ← import into MySQL
```

## 1. Upload the files
1. hPanel → **Websites → Manage → File Manager** → open `public_html`.
2. Delete the old/hacked files in `public_html` (keep a backup copy first).
3. Upload `exotica-hostinger.zip`, right-click → **Extract**. Move the **contents** of the extracted `public_html` folder into `public_html` (so `public_html/index.html` exists).
4. Make sure the hidden file `.htaccess` is present in `public_html` (File Manager → Settings → show hidden files).

## 2. Create the database
1. hPanel → **Databases → MySQL Databases** → create a database, user and strong password. Note all three (they look like `u123456789_exotica`).
2. **phpMyAdmin** → select the new database → **Import** → choose `database/schema.sql` → Go.

## 3. Configure
1. In `public_html/api/`, copy `config.sample.php` to `config.php`.
2. Edit `config.php`:
   - `db_name`, `db_user`, `db_pass` — from step 2 (`db_host` stays `localhost`).
   - `site_url` — e.g. `https://www.exoticaagonda.com` (no trailing slash).
   - `admin_email` — where booking and enquiry alerts go.
   - `mail_from` — an address on your domain, e.g. `no-reply@exoticaagonda.com` (create it under **Emails** so mail is delivered).
   - `tax_percent` — e.g. `12` if you charge 12% GST on top of the room rate; `0` if rates already include tax.
   - `setup_token` — any long random string (30+ characters).

## 4. Razorpay
1. Razorpay Dashboard → **Account & Settings → API Keys** → generate keys. Start in **Test mode** (`rzp_test_…`).
2. Put `razorpay_key_id` and `razorpay_key_secret` in `config.php`.
3. Razorpay → **Webhooks → Add new webhook**:
   - URL: `https://YOUR-DOMAIN/api/payments/webhook.php`
   - Secret: choose one, put the same value in `razorpay_webhook_secret`
   - Events: `payment.captured`, `order.paid`, `payment.failed`
4. Make a test booking with Razorpay's test card/UPI. When it works, switch to **Live** keys in `config.php` and add the webhook again in Live mode.

## 5. Create the admin account
Run once from any computer (replace the values):

```bash
curl -X POST https://YOUR-DOMAIN/api/setup.php \
  -H "Origin: https://YOUR-DOMAIN" -H "Content-Type: application/json" \
  -d '{"token":"YOUR_SETUP_TOKEN","name":"Resort Admin","email":"you@example.com","password":"A-strong-password-10+"}'
```

Then **delete `public_html/api/setup.php`**.

## 6. SSL and go live
1. hPanel → **Security → SSL** → install the free SSL. The `.htaccess` forces HTTPS.
2. Sign in at `https://YOUR-DOMAIN/admin/login/` → **Rooms** → set the nightly rate and number of rooms for each category. A room with rate 0 cannot be booked.
3. Make one real low-value test booking, then refund it from Razorpay and mark it refunded in **Admin → Bookings**.

## How booking works
- Guest picks dates/room → price is calculated on the server (rates from the database, tax from config).
- On “Pay”, the room is **held for 15 minutes** and a Razorpay order is created. Two guests can never pay for the same last room: availability is checked inside a locked database transaction.
- After payment, the signature is verified on the server and the booking becomes **confirmed**; the guest and `admin_email` get an email. The webhook confirms it too if the guest closes the browser early.
- If a payment arrives after the hold expired and someone else took the room, the booking is marked **needs action** on the dashboard — refund it in Razorpay or move the guest.
- Guests can create an account (**Sign in** in the header) to see all bookings, or look one up with reference + email.

## Admin panel (`/admin/`)
Dashboard (arrivals, departures, revenue), Bookings (search, filter, detail, cancel, mark refunded, notes), Rooms (rates, number of rooms, open/close booking), Inquiries (contact form messages), Guests, Settings (change password).

## Security notes
- `config.php` holds secrets: it is blocked from the web by `.htaccess` and is never in git.
- Passwords are stored with `password_hash`; logins are rate-limited (5 tries / 15 min).
- All state-changing requests check the Origin header (CSRF), all SQL uses prepared statements.
- The old MongoDB and Supabase passwords from the previous site are in the public GitHub history — **change them / close those accounts**.

## Updating the site later
On a computer with Node 18+: `npm ci && npm run build:hostinger` → upload the new `dist/public_html` contents, **keeping your existing `api/config.php`**.
