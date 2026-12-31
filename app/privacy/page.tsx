import { PublicShell } from '@/components/site/PublicShell';

export const metadata = { title: 'Privacy Policy' };

// Built-in privacy policy. It describes what the platform actually collects.
// Have it reviewed before launch, and update "Last updated" when you change it.
export default function PrivacyPage() {
  return (
    <PublicShell>
      {({ contactEmail }) => (
        <main className="bg-[linear-gradient(180deg,#FAF7FF,#FDE8F3,#EDE4FF)]">
          <article className="mx-auto max-w-3xl space-y-6 px-4 py-16 leading-relaxed text-dusty sm:px-8">
            <div>
              <p className="eyebrow">Informatix Girls</p>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-purple">Privacy Policy</h1>
              <p className="mt-2 text-sm">Last updated: December 2026</p>
            </div>

            <p>Informatix Girls is a free, youth-led program for girls and gender-diverse students in Grades 6 to 12, in Canada and around the world. This page explains what we collect when someone visits our website or creates an Informatix Garden account, why we collect it, and who can see it.</p>

            <H2>Visiting the website</H2>
            <p>You can read our website without an account. We do not use advertising or tracking cookies. Videos on the site come from YouTube and only load when you press play; YouTube&apos;s own privacy policy applies to videos you watch.</p>

            <H2>What we collect when a student creates an account</H2>
            <ul className="list-disc space-y-1 pl-6">
              <li>Email address (to sign in and to send program emails). If you sign in with Google, we receive your email address and name from Google.</li>
              <li>First and last name, optional nickname, pronouns, city, country (and province or territory for students in Canada) and grade.</li>
              <li>That a parent or guardian gave consent, and when.</li>
              <li>Answers to our sign-up questions (for example how you heard about us and your daily pace).</li>
              <li>An optional profile photo.</li>
              <li>Activity on Informatix Garden: events attended, problem sets and lessons completed, points, levels, badges and certificate requests.</li>
            </ul>

            <H2>Why we collect it</H2>
            <p>To run Informatix Garden: to let students sign in, track progress and points, award badges and certificates, mark event attendance, and contact students about programs they joined. We use the city, country, province and grade answers to understand who we reach and to plan programs.</p>

            <H2>Who can see it</H2>
            <ul className="list-disc space-y-1 pl-6">
              <li><strong className="text-purple">You</strong> can see all of your own information.</li>
              <li><strong className="text-purple">Other students</strong> can only see your leaderboard entry: your nickname (or first name and last initial), photo, points and level. They can never see your email or other details.</li>
              <li><strong className="text-purple">Informatix Girls admins</strong> can see account details to run programs, mark attendance and review certificates.</li>
            </ul>
            <p>We do not sell student information or share it with advertisers. Data is stored with the services that run our platform: Supabase (database, sign-in and file storage) and Vercel (website hosting). Sign-in emails are sent through our email provider.</p>

            <H2>Parents and guardians</H2>
            <p>A parent or guardian must confirm consent before a student account is created. A parent or guardian can contact us at any time to see, correct or delete their child&apos;s information.</p>

            <H2>Keeping and deleting information</H2>
            <p>We keep account information while the account is active. A student or parent can ask us to correct or delete an account at any time by emailing{' '}
              <a className="link" href={`mailto:${contactEmail}`}>{contactEmail}</a>. When an account is deleted, its profile and progress are removed.</p>

            <H2>Contact</H2>
            <p>Questions about this policy? Email <a className="link" href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
          </article>
        </main>
      )}
    </PublicShell>
  );
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-2 text-2xl font-extrabold tracking-tight text-purple">{children}</h2>;
}
