# Switching PaddlePod onto the real system

About 30 minutes, and it all works from a phone. Nothing changes on the website until step 4,
and you can switch back at any time by emptying `pp/config.js` again.

**What you paste back to Claude:** only the two values in step 4 (the Project URL and the
publishable key). Both are meant to be public. **Never paste** the database password, the
`service_role` / secret key, or the Resend API key into a chat, an email or the website code.
Those go into the Supabase dashboard only.

---

## 1. Create the database (Supabase)

1. Go to **supabase.com** and sign up (GitHub sign-in is quickest).
2. **New project**
   - Name: `paddlepod`
   - Database password: tap **Generate a password** and save it in your password manager
   - Region: **West EU (London)**
   - Plan: Free is fine for testing (see "Costs" below before real families use it)
3. Wait about two minutes while it sets up.

## 2. Load the PaddlePod tables

1. Open this file on GitHub: `supabase/setup.sql`, tap **Raw**, then select all and copy.
2. In Supabase, open **SQL Editor** (left menu) > **New query**, paste, and tap **Run**.
3. You should see "Success. No rows returned". If you see an error, send Claude a screenshot of it.

This creates every table, the access rules for parents, teachers, coordinators, office staff and
super admins, the booking checks (places and prices are worked out by the database, not the
browser), and the starting data: both venues, all 20 stages, prices, and the Spring 2027 term.

## 3. Tell Supabase where the website lives

**Authentication** > **URL Configuration**

- **Site URL:** `https://paddlepod.vercel.app` for now (change it to `https://paddlepod.co.uk`
  when you switch the DNS)
- **Redirect URLs:** add all of these
  - `https://paddlepod.vercel.app/account/`
  - `https://paddlepod.co.uk/account/`
  - `https://www.paddlepod.co.uk/account/`

These are where the "confirm your email" and "reset your password" links send people.

## 4. Send Claude two values

**Project Settings** (cog icon) > **API Keys**

- **Project URL**, which looks like `https://abcdwxyz.supabase.co` (also shown under Data API)
- **Publishable key**, which starts with `sb_publishable_` (if you only see "anon public", send that one)

Claude puts these into `pp/config.js` and pushes. From then on the website and portal use the
real database. (You can also do it yourself: edit `pp/config.js` on GitHub and fill in `url` and `key`.)

## 5. Make yourself the super admin

1. Go to `/account/` on the website, tap **Create an account**, and sign up with your own email.
2. Tap the link in the confirmation email.
3. In Supabase **SQL Editor**, run this (with your email):

   ```sql
   update profiles set role = 'super' where email = 'you@paddlepod.co.uk';
   ```

4. Log out and back in: you are now in the staff portal as super admin.

To give staff their logins, ask each one to create an account at `/account/`, then run for example:

```sql
update profiles set role = 'admin'       where email = 'emma@paddlepod.co.uk';
update profiles set role = 'coordinator' where email = 'zoe@paddlepod.co.uk';
update profiles set role = 'teacher'     where email = 'paige@paddlepod.co.uk';
```

Giving someone a staff role also creates their staff record automatically. (A "Team access"
screen to do this without SQL is on the list below.)

## 6. Booking emails (Resend)

1. Go to **resend.com** and sign up (free plan: 3,000 emails a month, 100 a day).
2. **Domains** > **Add domain** > `paddlepod.co.uk`. Resend shows 3 or 4 DNS records: add them
   wherever you manage the paddlepod.co.uk DNS, then tap **Verify** (can take up to an hour).
3. **API Keys** > **Create API key**, permission **Sending access**. Copy it, but keep it out of chats.
4. In Supabase: **Edge Functions** > **Secrets** > add these:

   | Name | Value |
   |---|---|
   | `RESEND_API_KEY` | the key from step 3 |
   | `EMAIL_FROM` | `PaddlePod <bookings@paddlepod.co.uk>` |
   | `OFFICE_EMAIL` | the office inbox, e.g. `hello@paddlepod.co.uk` (gets replies, and a copy when a booking needs checking) |
   | `SITE_URL` | `https://paddlepod.co.uk` |

5. **Edge Functions** > **Deploy a new function** > **Via Editor**
   - Name: `send-email`
   - Delete the sample code, paste the whole of `supabase/functions/send-email/index.ts`
     (open it on GitHub, tap **Raw**, copy all), then **Deploy**
6. Open the function > **Details** (or Settings) and turn **off** "Verify JWT" / "Enforce JWT
   verification", then save. Guests book without logging in, so the website calls this function
   without a login. It is still safe: it only ever emails the address already on a booking, once.

### Login emails through Resend too

Supabase's own email sender is only for testing (a few emails an hour). So that sign-up and
password emails always arrive and come from PaddlePod:

**Authentication** > **Emails** > **SMTP Settings** > enable custom SMTP

- Host `smtp.resend.com`, Port `465`, Username `resend`, Password: your Resend API key
- Sender email `bookings@paddlepod.co.uk`, Sender name `PaddlePod`

You can also edit the wording of those emails under **Authentication** > **Emails** > **Templates**.

## 7. Check it works

On your phone, as a guest (or in a private tab):

1. Book an open swim on the website. You should get a reference like `PP-3FA92C` and an email.
2. Log in at `/account/` as super admin: the booking shows under **Website bookings · live** on Home.
3. Send the contact form: it shows under **New enquiries**.
4. In Supabase **Table Editor** > `bookings`, the booking is there.

To see the old prototype at any time, add `?prototype=1` to the address.

---

## What is live after this, and what is not yet

**Live:** website bookings (lessons and pay-as-you-go), live places, waiting lists, enquiries,
booking and cancellation emails, parent accounts (sign up, log in, reset password, My bookings,
cancel), staff logins in the right role, and the office's live view of bookings, waiting lists and
enquiries. Every change to bookings, families and staff records goes in an audit log.

**Not yet (needs Phil's input or comes next):**

- **The real timetable.** Lessons are booked against the sample timetable in `account/classes.js`.
  The `classes` table is ready; it needs the real classes, times, teachers and capacities.
- **Payments (Stripe).** Bookings are recorded with a price but no payment is taken yet.
- **Staff records** (observations, coordinator log, training, matrix), **Classroom** and
  **whiteboards** still save in each browser. Their tables and access rules are built and tested;
  each screen moves over next, one at a time.
- **A "Team access" screen** for giving staff roles without SQL.
- **The DNS switch** to your own hosting (last).

## Costs

- **Free plan:** 500 MB database, 50,000 monthly users. Free projects **pause after a week with
  little activity** and have **no automatic backups**. Fine for setting up and testing.
- **Pro plan, $25 a month:** never pauses, daily backups kept for 7 days, 8 GB database. Switch to
  this before real families' details go in. It is the only running cost apart from Stripe fees.
- **Resend:** free up to 100 emails a day (3,000 a month). Busy days beyond that need Pro, $20 a month.

## For developers

- `supabase/migrations/` is the source of truth; `supabase/setup.sql` is generated by
  `supabase/build_setup.sh` (migrations + `seed.sql`). Rebuild it after changing either.
- Access tests: `supabase/tests/run.sh` (local Postgres; see HANDOVER.md). End-to-end:
  `tests/live_setup.sh` then `python3 tests/live.py`. Email function: `node tests/email_test.mjs`.
