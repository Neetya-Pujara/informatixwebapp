# Informatix Girls platform

The public website plus the student platform (Attend, Practice, Learn, News, My Profile, leaderboard) and an admin panel.

**Stack:** Next.js 14 (App Router) · React · Tailwind CSS · Supabase (database, sign-in, file storage) · Resend (email) · Vercel (hosting)

| Area | URL |
|---|---|
| Public website | `/` (tabs: Home, Programs, Impact, Team, Partners, Get Involved, Contact) |
| Student sign up / log in | `/login`, then `/onboarding` the first time |
| Student platform | `/dashboard`, `/attend`, `/practice`, `/learn`, `/news`, `/profile` |
| Admin | `/admin/login` (no sign-up; admins are added by hand, see step 5) |

---

## One-time setup (about 45 minutes)

### 1. Create the Supabase project
1. Go to [supabase.com](https://supabase.com) → New project. Choose the **Canada (Central)** region, since the data belongs to Canadian students.
2. Save the database password somewhere safe.

### 2. Create the database
Run these three files **in this order**, one at a time. Paste the file's **contents**, not its name:
1. `supabase/migrations/0001_schema.sql` (tables, security rules, points logic)
2. `supabase/migrations/0002_storage.sql` (photo storage)
3. `supabase/seed.sql` (optional: default sign-up questions and starter badges)

For each file: open it on GitHub → click **Copy raw file** (top right of the code) → Supabase → **SQL Editor** → **New query** → paste → **Run**. Wait for "Success. No rows returned" before the next file. Run each file only once.

Supabase may warn that the query contains **destructive operations**. That's expected: it flags any query containing words like `revoke` or `delete`. Here `revoke` removes permissions students shouldn't have, and `delete` only appears inside functions that run later. On a new project nothing can be lost, so confirm and run.

When creating the project, keep the **Data API on**, use the **public schema**, and leave **automatically expose new tables** and **automatic RLS** on.

### 3. Set up sign-in
In Supabase → **Authentication**:

- **Sign In / Providers → Email:** keep it enabled.
- **Emails:** sign-in works with Supabase's default email, which contains a sign-in **link** (students should open it on the same device they requested it from). Supabase only lets you edit templates after you set up custom SMTP (step 4). Once you have, you can switch to a typed code, which works across devices. In both the **Confirm signup** and **Magic Link** templates, replace the body with something like:
  ```html
  <h2>Your Informatix Girls code</h2>
  <p>Enter this code to sign in: <strong style="font-size:24px">{{ .Token }}</strong></p>
  <p>It expires in 1 hour. If you didn't ask for it, you can ignore this email.</p>
  ```
- **URL Configuration:** skip for now. You'll fill it in after deploying (end of step 6), once you know the site's address.

**Google sign-in:**
1. In [Google Cloud Console](https://console.cloud.google.com), create a project, then go to **Google Auth Platform** (APIs & Services → OAuth consent screen) and set it up:
   - **Audience: External**. "Internal" only allows accounts from your own Google Workspace organisation, which would block students' personal and school accounts.
   - App name `Informatix Girls`, support and developer contact email `informatixgirls@gmail.com`.
   - Data access / scopes: only `email`, `profile` and `openid`. These are basic scopes, so no long Google review is needed.
2. **Clients → Create client → Web application.** Under **Authorized redirect URIs** add Supabase's callback, e.g. `https://YOUR-PROJECT.supabase.co/auth/v1/callback` (copy the exact address from Supabase → Authentication → Providers → Google). This is the only place this link goes. Leave "Authorized JavaScript origins" empty.
3. Paste the Client ID and Client Secret into Supabase → Authentication → Providers → Google and switch the provider on.
4. **Leave the app in Testing for now.** Under **Audience → Test users**, add yourself and your team (up to 100). Google sign-in works for them; everyone else can use the email link. You can't publish yet because Google asks for a homepage and privacy policy link, which only exist after deploying. You'll publish at the end of step 6.

> There are two different callback links. **Supabase's** (`…supabase.co/auth/v1/callback`) goes only in Google Cloud (above). **Your site's** (`…vercel.app/auth/callback`) goes only in Supabase's URL Configuration (step 6).

### 4. Email (important)
Supabase's built-in email only sends a handful of emails per hour. That's enough for testing, **not for a real cohort**.

**Now, without a domain: Gmail SMTP.** In Supabase → Authentication → Emails → **SMTP Settings**: host `smtp.gmail.com`, port `465`, username `informatixgirls@gmail.com`, password = a Gmail **app password** (Google Account → turn on 2-Step Verification → Security → App passwords), sender email the same Gmail address, sender name `Informatix Girls`. Gmail allows roughly 500 emails a day. This also unlocks editing the email templates (step 3).

**Later, with a domain:**
1. Buy a domain (e.g. `informatixgirls.ca`) and verify it in [Resend](https://resend.com).
2. In Supabase → Authentication → Emails → **SMTP Settings**, enable custom SMTP with Resend's SMTP details. Sign-in codes then go through Resend.
3. Set `RESEND_API_KEY` and `EMAIL_FROM` in Vercel (step 6) so the app's own emails (contest invitations, certificate approvals) are sent.

Without a verified domain, Resend can only send to your own address. Until then the app skips its own emails, and students still get the same message as an in-app notification.

### 5. Create admin accounts
Admins can't sign up. For each admin:
1. Supabase → Authentication → Users → **Add user** → *Create new user* with email + a strong password, tick *Auto Confirm User*.
2. SQL Editor:
   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'admin@example.com';
   ```
3. They log in at `/admin/login`.

To remove an admin: `delete from public.admins where email = 'admin@example.com';`

### 6. Deploy on Vercel
1. [vercel.com](https://vercel.com) → Add New → Project → import `Neetya-Pujara/informatixwebapp`.
2. Add environment variables (Settings → Environment Variables), see `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Supabase → Project Settings → API)
   - `NEXT_PUBLIC_SITE_URL` (e.g. `https://informatixwebapp.vercel.app`)
   - `RESEND_API_KEY`, `EMAIL_FROM` (optional until step 4 is done)
3. Deploy. Vercel gives you an address like `https://informatixwebapp.vercel.app`.
4. **Connect the address to Supabase** (sign-in links won't work until you do). In Supabase → Authentication → **URL Configuration**:
   - *Site URL*: your Vercel address, e.g. `https://informatixwebapp.vercel.app`
   - *Redirect URLs*: add `https://informatixwebapp.vercel.app/auth/callback` (and `http://localhost:3000/auth/callback` if you'll run the site on your own computer)
5. If the address differs from what you put in `NEXT_PUBLIC_SITE_URL`, update that variable in Vercel and redeploy.
6. **Publish Google sign-in.** Check that the homepage and `/privacy` page load (read the privacy page first; parents will see it). Then in Google Cloud → Google Auth Platform:
   - **Branding:** homepage `https://informatixwebapp.vercel.app`, privacy policy `https://informatixwebapp.vercel.app/privacy`, authorized domain `informatixwebapp.vercel.app`. Don't upload a logo yet: a logo makes Google require a full brand verification.
   - **Audience → Publish app.**

   If Google refuses the `vercel.app` address and asks you to prove you own the domain, keep Google sign-in in Testing until you have your own domain (verify it in Google Search Console, then use it here). Email sign-in works for everyone meanwhile.

When you get a domain, add it in Vercel → Domains, then update `NEXT_PUBLIC_SITE_URL` and the Supabase URLs.

### 7. First things to do in the admin panel
- **Settings:** paste the Google Drive link to the parental consent form (set it to "Anyone with the link can view").
- **Sign-up form:** review the extra questions.
- Add an event, a problem set and a course, then sign up with a test student account to try everything.

---

## Local development
```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev                   # http://localhost:3000
npm run typecheck             # see "Before launch"
```

## Editing the public website
All text, team members and photos for the public site are in **`content/site.ts`**. Put photos in `public/images/` and set the path (e.g. `image: '/images/hero.jpg'`). Any photo left as `null` shows a branded placeholder. Impact numbers and testimonials stay hidden until you fill them in.

---

## How the rules work

**Who can register:** grades 6–12 and pronouns not in the blocked list (default: `he/him`), plus the parental consent box. This is checked **in the database**, not just the form. You can change all of it in Admin → Settings.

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

**Events:** disappear from the student site one month after they end.

## Security, in short
- Every table has Row Level Security. Students can read only their own private data. Other students see only leaderboard info (nickname or first name + last initial, photo, points, level), never emails.
- Points, badges, completions and approvals change only through database functions that re-check the rules.
- Admin rights come only from the `admins` table and are re-checked on every admin page, action and database call.
- No secret keys are used by the app; it only uses Supabase's public key plus each user's own session.

## Before launch
- [ ] Run `npm run typecheck` and fix anything it reports, then set `typescript.ignoreBuildErrors` to `false` in `next.config.mjs`. (The first version was written in an environment that couldn't install packages, so type errors are allowed through the build for now.)
- [ ] Custom email domain + SMTP (step 4).
- [ ] Have the privacy policy (`app/privacy/page.tsx`) and consent form reviewed.
- [ ] Replace placeholders in `content/site.ts` (photos, Impact numbers, LinkedIn link, partner logos).
