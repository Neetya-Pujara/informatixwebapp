import 'server-only';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { resolveContent, type Faq, type LandingCard, type LandingData, type Partner } from '@/content/landing';

export const DEFAULT_CONTACT_EMAIL = 'informatixgirls@gmail.com';

// Used only if the database can't be reached or 0003_landing.sql hasn't been
// run yet, so the public site never shows an empty page.
const FALLBACK_CARDS: LandingCard[] = [
  { id: 'f1', kind: 'news', tag: 'Student of the Month', date_label: 'Dec 2026', title: 'How Grade 9 Student Maya Solved Her First 25 DMOJ Problems', summary: 'Starting with zero competitive programming background in September, Maya stuck to 30 minutes a day in Informatix Garden and earned her Medium level badge.', cta_label: '', link_url: null, image_url: null, image_alt: '', youtube_url: null, has_details: false },
  { id: 'f2', kind: 'news', tag: 'Informatix Garden', date_label: 'Nov 2026', title: 'New Beginner & Intermediate Problem Sets Live for Winter Term', summary: 'Explore curated DMOJ and LeetCode sets covering arrays, strings, greedy thinking, and prefix sums—complete with deadlines and point rewards.', cta_label: '', link_url: null, image_url: null, image_alt: '', youtube_url: null, has_details: false },
  { id: 'f3', kind: 'news', tag: 'Workshop & Media', date_label: 'Oct 2026', title: 'Recap: Demystifying Competitive Programming Live Workshop', summary: 'Students and educators from across Canada joined our interactive session to learn how contest scoring works, debug faster, and join the Informatix Garden community.', cta_label: '', link_url: null, image_url: null, image_alt: '', youtube_url: null, has_details: false },
  { id: 'f4', kind: 'event', tag: 'Bootcamp', date_label: 'August 2026', title: 'August Bootcamp', summary: 'A high-energy coding and problem-solving bootcamp introducing core algorithmic thinking, clean code structure, and collaborative practice for students getting started in competitive programming.', cta_label: '', link_url: null, image_url: '/images/event-august-bootcamp-poster.jpg', image_alt: 'August Bootcamp testimonial video', youtube_url: 'https://youtu.be/Y7pQNKqMnAQ', has_details: false },
  { id: 'f5', kind: 'event', tag: 'Webinar & Panel', date_label: 'Fall 2026', title: 'Girls in CS Webinar', summary: 'An interactive speaker session and live Q&A bringing together inspiring women and gender-diverse role models in computer science to share pathways, study tips, and real-world experiences.', cta_label: '', link_url: null, image_url: '/images/event-girls-in-cs.jpg', image_alt: 'Three students working together on a laptop', youtube_url: null, has_details: false },
];
const FALLBACK_PARTNERS: Partner[] = [
  { id: 'p1', name: 'Aurora Public Library', description: 'Supporting accessible community learning and welcoming spaces for youth exploration.', logo_url: '/images/partner-aurora-public-library.png', website_url: null },
  { id: 'p2', name: 'HerHacks', description: 'Championing collaborative building, creative problem-solving, and confidence for women and gender-diverse hackers.', logo_url: '/images/partner-herhacks.png', website_url: null },
  { id: 'p3', name: 'CodeHER Competition', description: 'Encouraging algorithmic thinking, friendly contest spirit, and hands-on coding challenges.', logo_url: '/images/partner-codeher.png', website_url: null },
];
const FALLBACK_FAQS: Faq[] = [
  { id: 'q1', question: 'Who can join Informatix Girls?', answer: 'Informatix Garden is open to girls and gender-diverse students in Grades 6 through 12, with parent or guardian consent. Everyone starts at the Beginner level—no prior coding or competitive programming experience is needed.' },
  { id: 'q2', question: 'What is Informatix Garden?', answer: 'Informatix Girls is the nonprofit that runs workshops, webinars and programs across Canada; Informatix Garden is our interactive student learning platform with video lessons, DMOJ and LeetCode problem sets, contests, points, levels and badges.' },
  { id: 'q3', question: 'How much time do I need to commit each day?', answer: 'During sign-up you choose a pace: Easy (30 mins/day), Medium (1 hour/day), or Challenge (2 hours/day). You can adjust as school and extracurriculars change.' },
  { id: 'q4', question: 'How do parental consent and student privacy work?', answer: 'During registration, a parent or guardian reads the linked consent form and confirms approval before the account is created. Student email addresses are only visible to the student and Informatix Girls admins.' },
  { id: 'q5', question: 'How do courses, DMOJ contests, and certificates work?', answer: 'Lessons unlock in order. Finishing a course unlocks a timed DMOJ contest: scoring over 50% qualifies for a Completion certificate, and 80%+ for Distinction, after an admin confirms your score.' },
];

type Raw = {
  content?: unknown;
  contact_email?: string | null;
  consent_form_url?: string | null;
  cards?: LandingCard[];
  partners?: Partner[];
  faqs?: Faq[];
};

/** Published landing data for the public site (one database call per request). */
export const getLanding = cache(async (): Promise<LandingData> => {
  const supabase = createClient();
  const { data, error } = await supabase.rpc('get_landing');
  if (error || !data) {
    if (error) console.error('[landing] get_landing failed; showing built-in content', error.message);
    return { content: resolveContent({}), contactEmail: DEFAULT_CONTACT_EMAIL, consentUrl: undefined, cards: FALLBACK_CARDS, partners: FALLBACK_PARTNERS, faqs: FALLBACK_FAQS };
  }
  const raw = data as Raw;
  return {
    content: resolveContent(raw.content),
    contactEmail: raw.contact_email || DEFAULT_CONTACT_EMAIL,
    consentUrl: raw.consent_form_url && /^https:\/\//i.test(raw.consent_form_url) ? raw.consent_form_url : undefined,
    cards: raw.cards ?? [],
    partners: raw.partners ?? [],
    faqs: raw.faqs ?? [],
  };
});
