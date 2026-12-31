# HappyTap website: notes for the developer

This is the full code of https://new.happytap.in as it was live on 30 December 2026.
It is plain PHP, HTML and JavaScript. There is no build step, no Composer and no npm.

## What is in the zip

| Folder or file | What it is |
|---|---|
| `public_html/` | The website. Upload its contents, hidden `.htaccess` included, to the web folder |
| `private/` | Must sit beside `public_html`, never inside it. It holds the database password and the key files |
| `supabase/` | `schema.sql` makes the database, `import.php` brings in existing data |
| `get-films.php` | Fetches the 20 how-to films (210 MB), which are too large for this zip |

Not in the zip: customer data, customer pictures (`public_html/u`), the database and all passwords and keys.

## 1. Put it on the server

1. PHP 8.3 with `pdo_pgsql`, `curl`, `gd` (with FreeType), `mbstring` and `zlib`. Apache or LiteSpeed with `mod_rewrite`. On nginx, copy the rules of `.htaccess` by hand.
2. Keep this layout. The scheduled job reads the domain from the name of the folder above `public_html`:

   ```
   <domain>/private/
   <domain>/public_html/
   ```

   For another place for the private folder, set the environment variable `HT_PRIV` for the web server and for cron.
3. PHP must be able to write to `private/` and `public_html/u/`.
4. Films: in the unzipped folder, run `php get-films.php` once, while new.happytap.in is still online. Without them everything works except the "How it works" films.
5. HTTPS is needed. NFC, sign-in and Razorpay depend on it.
6. Cron, every minute: `php /path/to/<domain>/public_html/cron.php`. It sends the waiting emails and does the hourly work.

7. The database is Supabase. Do this before the first visit:
   1. Make a project at supabase.com. Choose the region nearest to the web server (Mumbai, `ap-south-1`, for India): every page asks the database several times.
   2. Open SQL Editor, paste all of `supabase/schema.sql` and press Run.
   3. Press Connect at the top and choose Transaction pooler. Copy `private/supabase.example.json` to `private/supabase.json` and fill in the host, port (6543), user and database password from there.
   4. To bring in the data of new.happytap.in: `php supabase/import.php private/ht.sqlite` (this one step needs `pdo_sqlite`).

Only the database is in Supabase. Sign-in, pictures (`public_html/u`), Razorpay and email work as before. The anon and service keys of Supabase are not used.

## 2. Razorpay

No payment link is needed. The Razorpay checkout is already built in (`pay.js`, `keys.php`, `api.php`).

1. In Razorpay, open Account and settings, API keys, and generate a key.
2. Fill in `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `private/.env` (`private/.env.example` shows the form). Variables of the same name set in the hosting panel go first. With both empty, the owner can type the keys at `/admin`, Connections, instead; those are stored in `private/keys.json`.
3. Use test keys first (`rzp_test_`), place one order, then change to the live keys (`rzp_live_`).

How it works: the server prices the order and creates the Razorpay order, the browser opens the checkout, and the server checks the signature before the order counts as paid. If a customer closes the window after paying, the hourly job finds the payment at Razorpay. There is no webhook.

**Important:** until keys are set, the site shows a test payment that marks an order as paid without any money. Do not open the site to customers before the keys are in.

**Admins:** full admin rights belong to the addresses in the constant `OWNERS` in `ht.php` (`happytapnow@gmail.com` and `hello@happytap.in`). They sign in at `/admin` with a 6-digit code sent to that mailbox; there are no passwords. Other staff are added at `/admin`, Staff, each with a role.

## 3. The database on Contabo

This cannot be joined by changing a connection string. The current happytap.in uses MongoDB. This site uses Postgres on Supabase. The old data has to be exported and imported once:

1. Export users, profiles, companies, employees and orders, with the picture folder.
2. Try the import on a test copy.
3. On the day of the move, stop changes on the old site, export again and import.

Tables that matter (all are in `supabase/schema.sql`; the `report` schema there has readable views):

| Table | Holds |
|---|---|
| `users` | One row for each account: email (unique), name, phone, plan start and end (`pstart`, `puntil`, in milliseconds) and kind of plan (`pkind`: `trial`, `card` or `paid`) |
| `profiles` | The public address (`slug`, unique), owner (`uid`), `kind`, `pid`, and the page itself as JSON in `v`: `{"main":{...},"more":[],"o":{...}}` |
| `docs` | JSON settings. Scope `site` is the shop: prices, products, plans, emails. Scope `u<id>` belongs to one user. A company's staff list is `u<id>` / `team` |
| `orders` | One row for each order, details as JSON in `v` |
| `items`, `hits`, `pics`, `bookings` | Leads and other lists, visit counts, card pictures, bookings |

Please note for the import:

- Pass every profile through `pageof()` and `ownset()` in `ht.php`. They define and clean the fields.
- **Keep every old profile address exactly the same.** Printed cards and QR codes already point to them. Compare the old web addresses with the new ones (`/name`), and add redirects where they differ.
- Save pictures in `public_html/u/` and store them as `/u/<file>`.
- Leave the UPI ID empty where it is `pay@happytap`. The old site filled that in by itself.
- Old passwords are not needed. Sign-in is by email code.

**Settings made in the new admin panel** (prices, hidden designs, texts, emails) are in the `ht.sqlite` of new.happytap.in, not in this zip. To keep them, import a copy of that file with `supabase/import.php`. Ask Balamohan for it. It holds personal data, so send it privately and delete the test users and test orders in it before opening.

## 4. Email

Open Connections, Sending email, and type the mailbox password there. Until then the server's own mail is used, which is limited on most hosts. Sign-in codes go by email, so test this first.

## 5. Before it opens on happytap.in

- Remove `X-Robots-Tag` in `.htaccess` and the `robots` meta tag in `page.html`, or Google will not list the site.
- In `shell.html` and `page.html`, remove the "Preview" and "Test site" words: page title, tag in the top bar, note on the first screen, order step and footer.
- Search for `new.happytap.in` in `ht.php` and `dev.js`.
- Add the domain to the Google sign-in client, if Google sign-in is used.
- Do not put the zip, `get-films.php` or this file in the web folder.

## Known and still open

- When a profile is edited in Admin, Users, the change is not yet passed on to the person's public page.
- In Admin, Connections, "API and webhooks" is a screen only. Its buttons are switched off.
