# Informatix Girls website + Informatix Garden

The public website (landing page), **Informatix Garden** (the student platform: Attend, Practice, Learn, News, My Profile, leaderboard) and an admin panel.

**Stack:** Next.js 14 (App Router) · React · Tailwind CSS · Supabase (database, sign-in, file storage) · Vercel (hosting) · Gmail SMTP for sign-in emails · Resend (optional, for the app's own emails)

**Live address:** https://informatixgirls.org (domain from GoDaddy, site hosted on Vercel)

| Area | URL |
|---|---|
| Public website | `/` (Mission, About Us, Informatix Garden, Events & News, Partners, FAQ), `/privacy`, `/highlights/…` (full story of a news or event card) |
| Student sign up / log in | **Sign Up** and **Log In** pop-ups on the website, or the full `/login` page (email + password or Google); `/onboarding` the first time; `/reset-password` from a reset email |
| Informatix Garden | `/dashboard`, `/attend`, `/practice`, `/learn`, `/news`, `/profile` |
| Admin | `/admin/login` (no sign-up; admins are added by hand, see step 5) |
| Edit the website | Admin → **Landing page** |

---

## Updating an existing setup (December 2026 redesign)

If you already ran `0001`, `0002` and `seed.sql` earlier, you only need to:

1. **Run the new database file:** open `supabase/migrations/0003_landing.sql` on GitHub → **Copy raw file** → Supabase → **SQL Editor** → **New query** → paste → **Run**. It only *adds* new tables (landing page text, news/event cards, partners, FAQ) and a contact-email setting. Existing users and data are not touched. Run it once.
2. Let Vercel rebuild from GitHub (it does this automatically after each push).
3. **Connect informatixgirls.org** (step 6 below), then update the addresses in Vercel, Supabase and Google (step 7).

Until `0003` is run, the website still shows the built-in text and cards, and Admin → Landing page shows a reminder to run it.

---

## One-time setup

### 1. Create the Supabase project
1. Go to [supabase.com](https://supabase.com) → New project. Choose the **Canada (Central)** region, since the data belongs to Canadian students.
2. Save the database password somewhere safe. The website never uses it.

When creating the project, keep the **Data API on**, use the **public schema**, and leave **automatically expose new tables** and **automatic RLS** on.

### 2. Create the database
Run these files **in this order**, one at a time. Paste the file's **contents**, not its name:
1. `supabase/migrations/0001_schema.sql` (tables, security rules, points logic)
2. `supabase/migrations/0002_storage.sql` (photo storage)
3. `supabase/seed.sql` (default sign-up questions and starter badges)
4. `supabase/migrations/0003_landing.sql` (editable landing page: text, news/event cards, partners, FAQ)

For each file: open it on GitHub → click **Copy raw file** (top right of the code) → Supabase → **SQL Editor** → **New query** → paste → **Run**. Wait for "Success. No rows returned" before the next file. Run each file only once.

Supabase may warn that the query contains **destructive operations**. That's expected: it flags any query containing words like `revoke` or `delete`. Here `revoke` removes permissions students and visitors shouldn't have, and `delete` only appears inside functions that run later. Confirm and run.

### 3. Set up sign-in
In Supabase → **Authentication**:

Students sign up with **email + password** (or Google), confirm their email once, and from then on log in with email + password. "Forgot password?" emails a link to choose a new one.

- **Sign In / Providers → User Signups:** *Allow new users to sign up* **on**, *Confirm email* **on**.
- **Sign In / Providers → Email:**
  - *Enable email provider*: on
  - *Secure email change*, *Secure password change*: on
  - *Require current password when updating*: **off** (otherwise "Forgot password?" can't work)
  - *Minimum password length*: **8**; *Password requirements*: **Letters and digits** (the site checks the same rule)
  - *Enable magic links and email OTP*: off (the site no longer uses email links to log in)
- **Emails → Templates:** keep the default **Confirm signup** and **Reset password** templates (they contain the link the site needs). Confirmation and reset links work when opened in the same browser the student used on the site.
- **URL Configuration:** see step 7.

**Google sign-in:**
1. In [Google Cloud Console](https://console.cloud.google.com), create a project, then go to **Google Auth Platform** (APIs & Services → OAuth consent screen) and set it up:
   - **Audience: External**. "Internal" only allows accounts from your own Google Workspace organisation, which would block students' personal and school accounts.
   - App name `Informatix Girls`, support and developer contact email `informatixgirls@gmail.com`.
   - Data access / scopes: only `email`, `profile` and `openid`. These are basic scopes, so no long Google review is needed.
2. **Clients → Create client → Web application.** Under **Authorized redirect URIs** add Supabase's callback, e.g. `https://YOUR-PROJECT.supabase.co/auth/v1/callback` (copy the exact address from Supabase → Authentication → Providers → Google). This is the only place this link goes. Leave "Authorized JavaScript origins" empty.
3. Paste the Client ID and Client Secret into Supabase → Authentication → Providers → Google and switch the provider on.
4. Keep the app in **Testing** (add your team under **Audience → Test users**) until the domain works. You publish it in step 7.

> There are two different callback links. **Supabase's** (`…supabase.co/auth/v1/callback`) goes only in Google Cloud (above). **Your site's** (`https://informatixgirls.org/auth/callback`) goes only in Supabase's URL Configuration (step 7).

### 4. Email
Supabase's built-in email only sends a handful of emails per hour: enough for testing, **not for a real cohort**.

**Gmail SMTP** (what we use): Supabase → Authentication → Emails → **SMTP Settings**: host `smtp.gmail.com`, port `465`, username `informatixgirls@gmail.com`, password = a Gmail **app password** (Google Account → turn on 2-Step Verification → Security → App passwords), sender email the same Gmail address, sender name `Informatix Girls`. Gmail allows roughly 500 emails a day (sign-up confirmations and password resets).

**Optional later:** to send from an `@informatixgirls.org` address (more trustworthy, less likely to land in spam), verify the domain in [Resend](https://resend.com) (it gives you DNS records to add in GoDaddy), switch Supabase's SMTP settings to Resend, and set `RESEND_API_KEY` and `EMAIL_FROM` in Vercel so the app's own emails (contest invitations, certificate approvals) are sent too. Without Resend the app skips its own emails, and students still get the same message as an in-app notification.

### 5. Create admin accounts
Admins can't sign up. For each admin:
1. Supabase → Authentication → Users → **Add user** → *Create new user* with the email (e.g. `informatixgirls@gmail.com`) and a strong password, tick *Auto Confirm User*.
2. SQL Editor:
   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'informatixgirls@gmail.com';
   ```
3. They log in at `/admin/login`.

An admin email can't also be used as a student account. To remove an admin: `delete from public.admins where email = 'admin@example.com';`

### 6. Deploy on Vercel and connect informatixgirls.org
**Deploy**
1. [vercel.com](https://vercel.com) → Add New → Project → import `Neetya-Pujara/informatixwebapp` (already done).
2. Environment variables (Settings → Environment Variables), see `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Supabase → Project Settings → API)
   - `NEXT_PUBLIC_SITE_URL` = `https://informatixgirls.org`
   - `RESEND_API_KEY`, `EMAIL_FROM`: only if you set up Resend (step 4)

   Never put the Supabase `service_role` key, the database password or the Gmail app password in Vercel.

**Connect the domain**
1. Vercel → your project → **Settings → Domains** → add `informatixgirls.org`. When Vercel asks, also add `www.informatixgirls.org` and choose to **redirect www to informatixgirls.org**. (Everyone who types either address lands on the same site.)
2. Vercel shows the DNS records to add, usually an **A** record for `@` and a **CNAME** record for `www`. Keep that page open.
3. In **GoDaddy**: My Products → next to `informatixgirls.org` click **DNS** (or Domain → Manage DNS).
   - If there's an **A** record named `@` pointing to GoDaddy's "Parked" page, **edit** it (or delete it and add a new one) so it uses the value Vercel shows.
   - If there's a **CNAME** named `www`, edit it to the value Vercel shows (something like `cname.vercel-dns.com` or a project-specific address); otherwise add it.
   - If **Domain Forwarding** is turned on for this domain in GoDaddy, turn it off.
   - Leave other records (MX, TXT) alone.
4. Back in Vercel, wait until both domains show **Valid Configuration**. Usually minutes, sometimes a few hours.
5. **HTTPS is automatic**: Vercel issues the security certificate itself. Nothing to buy or set up.
6. In Vercel → Deployments, **Redeploy** the latest deployment so `NEXT_PUBLIC_SITE_URL` takes effect.

### 7. Point sign-in at the new address
1. **Supabase** → Authentication → **URL Configuration** (sign-in links won't work until you do this):
   - *Site URL*: `https://informatixgirls.org`
   - *Redirect URLs*: `https://informatixgirls.org/auth/callback` (sign-up confirmations and Google) and `https://informatixgirls.org/auth/callback/reset` (password resets). Keep the matching two vercel.app addresses too if you still test on the Vercel address, and add `http://localhost:3000/auth/callback` if you'll run the site on your own computer.
2. **Google sign-in: verify the domain and publish.**
   - In [Google Search Console](https://search.google.com/search-console) → Add property → **Domain** → `informatixgirls.org`. Google gives you a **TXT** record: add it in GoDaddy DNS (type TXT, name `@`, value as given), then click Verify. Use the same Google account that owns the Google Cloud project.
   - Google Cloud → Google Auth Platform → **Branding**: homepage `https://informatixgirls.org`, privacy policy `https://informatixgirls.org/privacy`, authorized domain `informatixgirls.org`. Read the privacy page first; parents will see it.
   - **Audience → Publish app.** With only the basic scopes, publishing is quick. Adding a logo makes Google require a brand verification review (a few days), so add it once everything else works.
3. Test: open https://informatixgirls.org in a private window, press **Sign Up**, and sign in with Google and with email.

### 8. First things to do in the admin panel
- **Settings:** paste the Google Drive link to the parental consent form (set it to "Anyone with the link can view"); check the contact email (`informatixgirls@gmail.com`).
- **Landing page:** check the text, cards, partners and FAQ (see below).
- **Sign-up form:** review the extra questions.
- Add an event, a problem set and a course, then sign up with a test student account to try everything.

---

## Editing the website (Admin → Landing page)

| Tab | What it changes | When visitors see it |
|---|---|---|
| **Text & photos** | Every heading, paragraph, button label and photo on the landing page, section by section | After **Publish changes**. Saving only updates the draft. **Preview draft** shows it first. **Version history** keeps every publish and can copy an old one back into the draft. **Discard draft** throws away unpublished changes. |
| **News & event cards** | Add, edit, hide, reorder and remove cards in *Latest News* and *Past Events*. Each card can have a photo, a YouTube video (events), a full story with more photos (gets its own page), or an outside link. | Straight away |
| **Partners** | Partner cards: name, description, logo, optional website link | Straight away |
| **FAQ** | Questions and answers (numbered automatically) | Straight away |

- **Photos** are uploaded from your computer (PNG, JPG, WebP or GIF, up to 5 MB) and stored in Supabase Storage. The starting photos and logos live in `public/images/`.
- **Videos** are never uploaded to our site: upload them to YouTube (public or unlisted) and paste the link. They play inside the card; until someone presses play, nothing loads from YouTube. Without a photo, the card shows YouTube's own preview image.
- **Contact email** (footer, Volunteer and Support pop-ups) is in Admin → Settings.
- The built-in default text is in `content/landing.ts`. Anything an admin hasn't changed falls back to it.
- The privacy policy is the built-in page `app/privacy/page.tsx`.

---

## Local development
```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev                   # http://localhost:3000
npm run typecheck             # see "Before launch"
```

---

## How the rules work

**Who can register:** girls and gender-diverse students in grades 6–12, plus the parental consent box. Grades and blocked pronouns (default: `he/him`) are checked **in the database**, not just the form. You can change them in Admin → Settings.

**Points** (all automatic, students can never edit them):
| Source | When |
|---|---|
| Event | An admin marks the student as attended (paste emails from the Luma guest list). RSVP alone gives nothing. |
| Problem set | Every problem is ticked before the deadline, after clicking "I'm in". |
| Course certificate | An admin approves Completion or Distinction. |
| Manual | An admin adds or removes points on a student's page. |

**Levels:** everyone starts as Beginner; Medium and Advanced thresholds are set in Admin → Settings (default 300 / 1000).

**Badges:** automatic rules (points, problem sets, courses, events, distinctions) or given by an admin.

**Learn:** lessons unlock in order. Finishing the last lesson emails the DMOJ contest link. "Done contest" creates a pending request; an admin grants Completion or Distinction (or "Not met") in Admin → Certificate approvals, which adds points and notifies the student. Mailing the certificate itself is done outside the platform.

**Events:** disappear from Informatix Garden one month after they end.

## Security, in short
- Every table has Row Level Security. Students can read only their own private data. Other students see only leaderboard info (nickname or first name + last initial, photo, points, level), never emails.
- Logged-out visitors can't read any table. The public landing page gets its content from one database function (`get_landing`) that returns only **published** text, visible cards, partners and FAQs, and the public contact email. Drafts, version history and student data are never exposed.
- Points, badges, completions, approvals and publishing change only through database functions that re-check the rules and admin rights.
- Admin rights come only from the `admins` table and are re-checked on every admin page, action and database call.
- Links admins enter must start with `https://`; videos must be YouTube links.
- No secret keys are used by the app; it only uses Supabase's public key plus each user's own session.

## Before launch
- [ ] Run `npm run typecheck` and fix anything it reports, then set `typescript.ignoreBuildErrors` to `false` in `next.config.mjs`. (The code is written in an environment that can't install packages, so type errors are allowed through the build for now.)
- [ ] Have the privacy policy (`app/privacy/page.tsx`) and consent form reviewed.
- [ ] Replace the sample news cards (Maya, problem sets, workshop recap) with real ones, and add photos for the Grow Together and Become a Leader pillars.
