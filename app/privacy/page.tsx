import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { contactEmail } from '@/content/site';

export const metadata = { title: 'Privacy Policy' };

// DRAFT: have this reviewed before launch. It describes what the platform
// actually collects so families can make an informed choice.
export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-cream">
      <header className="border-b-2 border-purple">
        <div className="mx-auto max-w-3xl px-4 py-4"><Logo /></div>
      </header>
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-dusty">
        <h1 className="h1 text-purple">Privacy Policy</h1>
        <p>Informatix Girls is a free, volunteer-run program for students in grades 6 to 12 across Canada. This page explains what we collect when a student creates an account, why, and who can see it.</p>

        <h2 className="font-display text-2xl font-bold text-purple">What we collect</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>Email address (to sign in and to send program emails).</li>
          <li>First and last name, optional nickname, pronouns, city, province and grade.</li>
          <li>That a parent or guardian gave consent, and when.</li>
          <li>Answers to our sign-up questions (for example how you heard about us).</li>
          <li>An optional profile photo.</li>
          <li>Activity on the platform: events attended, problem sets and lessons completed, points, badges and certificate requests.</li>
        </ul>

        <h2 className="font-display text-2xl font-bold text-purple">Who can see it</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li><strong>You</strong> can see all of your own information.</li>
          <li><strong>Other students</strong> can only see your leaderboard entry: your nickname (or first name and last initial), photo, points and level. They can never see your email or other details.</li>
          <li><strong>Informatix Girls admins</strong> can see account details to run programs, mark attendance and review certificates.</li>
        </ul>
        <p>We do not sell or share student information with advertisers. Data is stored with our hosting providers (Supabase for the database and Vercel for the website) and emails are sent through Resend.</p>

        <h2 className="font-display text-2xl font-bold text-purple">Your choices</h2>
        <p>A student or parent can ask us to correct or delete an account at any time by emailing <a className="link" href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>

        <p className="pt-6"><Link href="/" className="link">← Back to the website</Link></p>
      </article>
    </main>
  );
}
