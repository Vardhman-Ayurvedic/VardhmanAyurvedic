# Vardhman Ayurvedic

Website and online store for Vardhman Ayurvedic, Vadodara (est. 1988).

Next.js 16 · React 19 · Tailwind CSS 4 · Supabase · Razorpay · Resend · hosted on Vercel.

## What's in it

| Area | Pages / features |
|---|---|
| Brand | Home, Our Story (timeline from 1988), Wholesale & Retail, Contact (map, call, WhatsApp) |
| Catalogue | Search by product, ingredient, brand or need · filters (category, type, need, brand, price, stock) · sorting · pagination · category pages · brand directory and brand pages · product pages with pack sizes, tabs, reviews, FAQs, related products |
| Customer accounts | Email login with a 6-digit code (account created automatically) · My Account with order history, order detail and status timeline, saved addresses, profile, "Order again" · checkout pre-fills the saved address |
| Order tracking | Track Order page for guests (order number + phone) · status timeline with notes from the store · customer emails on order and every status change |
| Commerce | Cart (saved in the browser) · checkout with Cash on Delivery and Razorpay (UPI, cards, netbanking) · order confirmation · server re-prices every order |
| Compliance | Every product has a classification (OTC, Prescription, Cosmetic, Raw Herb). Prescription products can never be added to cart or ordered online; they get a prescription-upload enquiry instead. Enforced in the UI, the order API, and the database |
| Enquiries | Product, wholesale, retail and general enquiry forms · prescription upload · WhatsApp shortcuts everywhere |
| Community | Review submission with star rating, photo, Instagram Reel link and consent · moderation before publishing · Instagram Reels grid |
| Admin: catalogue | Add/edit products, pack sizes, prices, stock and photos · show/hide and in-stock switches with bulk actions · brands (logos) and categories (images) |
| Admin: imports | Excel export, edit and re-upload with a preview of every change · import products and photos from Shopify-based brand websites (e.g. Himalaya), re-run to refresh prices and stock |
| Admin: website content | Announcement bar, hero text, offers slider, store details (logo, address, phone, WhatsApp, GST, hours, map, delivery charges, COD), Our Story text and photos |
| Admin (`/admin`) | Password login · orders with status updates and customer notes (customer is emailed) · enquiries (with prescription files) · review approve/reject · product list |
| Policies | Draft Privacy, Terms, Shipping and Returns pages (`/policies/...`) |
| SEO | Per-page titles and descriptions, product structured data, sitemap.xml, robots.txt |

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in what you have
npm run dev                  # http://localhost:3000
```

Without any keys the site still works: orders use Cash on Delivery, forms tell the customer to also WhatsApp you, and accounts show "coming soon".

### Local database with accounts (optional, needs Docker Desktop)

```bash
npx supabase start        # first run downloads the images
npx supabase status -o env
```

Copy `API_URL`, `ANON_KEY` and `SERVICE_ROLE_KEY` into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. Login code emails go to the local test inbox at http://127.0.0.1:54324. Stop it with `npx supabase stop`.

## Where to edit content

Products, brands, categories, photos, store details, banners and the Our Story page are edited in **Admin** (`/admin`). The files below only hold fixed facts and the demo seed data.

| What | File |
|---|---|
| Address, phone, WhatsApp, email, hours, Instagram, delivery fee, free-delivery threshold, COD on/off | `lib/site.ts` |
| Products (demo data for now) | `lib/data/products.ts` |
| Companies, categories, "shop by need" list | `lib/data/taxonomy.ts` |
| Sample reviews and Instagram Reels | `lib/data/community.ts` |
| Photos | `lib/images.ts` (stock photos until real store photos arrive) |
| Colours and fonts | `app/globals.css` and `app/layout.tsx` |

Everything marked **Demo** or **Sample** on the site is placeholder content and must be replaced before launch.

## Connecting the services

### 1. Supabase (database, customer accounts, file storage)
1. Create a free project at supabase.com (region: Mumbai).
2. Apply the database: `npx supabase link --project-ref <your-ref>` then `npx supabase db push` (or paste each file in `supabase/migrations/` into the SQL Editor, in order). This also creates the photo storage bucket and the website-content table. Optional: run `supabase/seed.sql` to load the demo catalogue; skip it if you will import real products straight away.
3. Project Settings → API → copy the URL, `anon` key and `service_role` key into `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.
4. Authentication → Emails → Templates: in both **Magic Link** and **Confirm signup**, replace the body with `supabase/templates/login-code.html` (it shows the 6-digit `{{ .Token }}` instead of a link). Set the code expiry to 600 seconds under Authentication → Providers → Email.
5. Authentication → Emails → SMTP Settings: turn on custom SMTP using Resend (host `smtp.resend.com`, port 465, user `resend`, password = your Resend API key). Supabase's built-in sender only allows a few emails per hour, which is not enough for customer logins.
6. Authentication → URL Configuration: set Site URL to your live domain.

### 2. Resend (emails you every order, enquiry and review)
1. Sign up at resend.com, create an API key → `RESEND_API_KEY`.
2. Set `NOTIFY_EMAIL` to the inbox that should receive them.
3. After verifying your domain in Resend, change `FROM_EMAIL` to e.g. `Vardhman Ayurvedic <orders@yourdomain.com>`.

### 3. Razorpay (online payments)
1. Complete KYC at razorpay.com.
2. Settings → API Keys → generate (start with Test mode) → `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
3. Redeploy. "Pay online" becomes available at checkout.

### 4. Admin
Set `ADMIN_PASSWORD` to a long random password, then open `/admin`.

## Going live (free to start)

1. Push this folder to a GitHub repository.
2. vercel.com → Add New Project → import the repo → add the environment variables from `.env.example` → Deploy.
3. Vercel → Project → Settings → Domains → add your domain and follow the DNS instructions (at GoDaddy: an `A` record for the root and a `CNAME` for `www`).
4. Every `git push` to `main` redeploys automatically.

## Monthly cost

| Service | Launch phase | After launch |
|---|---|---|
| Vercel | Free (Hobby) | $20/mo (Pro, needed for a commercial store) |
| Supabase | Free | Free until ~500 MB data / 1 GB files, then $25/mo |
| Razorpay | No monthly fee | ~2% per online payment |
| Resend | Free up to 3,000 emails/mo | Free at this volume |
| Domain | ~₹1,000/year | ~₹1,000/year |
| **Total** | **₹0/mo** | **~₹1,700/mo, ~₹3,800/mo once Supabase Pro is needed** |

Vercel's free Hobby plan is meant for non-commercial use, so move to Pro once real orders start.

## Before launch checklist

- [ ] Real address, phone, WhatsApp, email, hours and Instagram in `lib/site.ts`
- [ ] Google Maps embed URL for the exact store location (`mapEmbedUrl`)
- [ ] Real logo, store photos, founder photo, original-shop photo
- [ ] Real company list and logos, real product catalogue (prices, labels, OTC/Rx classification checked)
- [ ] Remove demo reviews and Reels
- [ ] Confirm delivery fee, free-delivery threshold and COD policy
- [ ] Supabase, Resend and Razorpay keys set in Vercel
- [ ] Supabase login-code email template and Resend SMTP configured (see Connecting the services)
- [ ] Review the draft Privacy, Terms, Shipping and Returns pages in `lib/data/policies.ts` (Razorpay requires them)
- [ ] Legal review of online sale eligibility for each product category

## Next phase

- Manage products from the admin dashboard and bulk-import the Excel catalogue (tables already exist in `supabase/schema.sql`)
- Phone OTP login (needs an SMS provider and DLT registration)
- Courier integration (Shiprocket/Delhivery) so tracking numbers and delivery status update automatically
- WhatsApp order updates through the WhatsApp Business API
