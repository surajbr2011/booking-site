# Exotica Agonda — Netlify setup (website + online booking)

The site is a static Next.js export. Booking, guest accounts and enquiries run in one
Netlify Function (`netlify/functions/api`, served at `/api/*`) with **MongoDB Atlas** as the database
and **Razorpay** for payments.

## 1. MongoDB Atlas (database)
1. https://cloud.mongodb.com → create a **new** project and a free **M0** cluster (region Mumbai).
   Do **not** reuse the old cluster/password from the hacked site.
2. **Database Access** → add a user with a strong password (role: *Read and write to any database*).
3. **Network Access** → add `0.0.0.0/0` (Netlify Functions have no fixed IP).
4. **Connect → Drivers** → copy the connection string (`mongodb+srv://…`), put your user/password in it.

Collections and indexes are created automatically on the first request.

## 2. Razorpay
1. Dashboard → **Account & Settings → API Keys** → generate keys (start in **Test mode**, `rzp_test_…`).
2. **Webhooks → Add new webhook**
   - URL: `https://YOUR-SITE/api/payments/webhook`
   - Secret: choose one (also goes in `RAZORPAY_WEBHOOK_SECRET`)
   - Events: `payment.captured`, `order.paid`, `payment.failed`
3. After a successful test booking, switch to **Live** keys and add the webhook again in Live mode.

## 3. Netlify environment variables
Netlify → Site → **Site configuration → Environment variables** (see `.env.example`):

| Variable | Value |
|---|---|
| `MONGODB_URI` | Atlas connection string |
| `MONGODB_DB` | `exotica` |
| `SESSION_SECRET` | 32+ random characters (signs guest login cookies) |
| `SITE_URL` | `https://your-domain` (no trailing slash) |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | from step 2 |
| `RAZORPAY_WEBHOOK_SECRET` | from step 2 |
| `RESORT_EMAIL` | where booking + enquiry emails go |
| `RESEND_API_KEY` | optional — free key from https://resend.com to send emails |
| `MAIL_FROM` | e.g. `Exotica Agonda <bookings@exoticaagonda.com>` (domain verified in Resend) |

Then **Deploys → Trigger deploy → Clear cache and deploy site**.
Build settings come from `netlify.toml` (command `npm run build`, publish `out`).

## 4. Room rates
Edit `booking.config.mjs` in the repo: nightly `rate` (₹) per room, `units` (how many rooms of that type),
`maxGuests`, `open`, plus `taxPercent`. A room with rate `0` cannot be booked online.
Commit and push — Netlify redeploys.

## How booking works
- Guest picks dates/room → server calculates the price from `booking.config.mjs`.
- On **Pay**, the room is held for 15 minutes and a Razorpay order is created. Availability is checked
  inside a MongoDB transaction that locks the room, so two guests can never pay for the same last room.
- After payment the Razorpay signature is verified on the server → booking **confirmed** → email to
  guest and `RESORT_EMAIL` (if Resend is set up). The webhook confirms it too if the guest closes the browser.
- If a payment arrives after the hold expired and someone else took the room, the booking is saved as
  `conflict` and the resort gets an **ACTION NEEDED** email → refund in Razorpay or move the guest.
- Guests can create an account (**Sign in** in the header) to see their bookings, or look one up with
  reference + email on `/account`.

## Where to see bookings
- **Email** (with Resend) for every confirmed booking and enquiry.
- **Razorpay dashboard** for payments and refunds (booking reference is in the payment notes).
- **Atlas → Browse Collections**: `bookings` (`status: "confirmed"` = paid and booked), `contacts`, `users`.
- Cancel a booking: refund in Razorpay, then in Atlas set its `status` to `"cancelled"` (frees the dates).

## Run locally
```bash
npm install
cp .env.example .env        # fill in values (Atlas + Razorpay test keys)
npx netlify-cli dev         # site + API on http://localhost:8888
```

## Security
- Passwords hashed with scrypt; login/lookup/contact are rate-limited; all POSTs check the Origin header.
- Secrets live only in Netlify environment variables — never commit `.env`.
- The old MongoDB and Supabase passwords from the previous site are in the public GitHub history:
  **delete those users/projects** and use new ones.
