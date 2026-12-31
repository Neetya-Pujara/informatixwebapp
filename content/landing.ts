// =====================================================================
// Landing page text: the DEFAULTS. Admins change any of this from
// Admin -> Landing page (saved in the database as a draft, then published).
// Anything an admin hasn't changed falls back to the text below, so this
// file is also the "factory reset" for the landing page.
//
// News/event cards, partners and FAQs are not here: they are rows in the
// database (landing_cards, partners, faqs) that admins add, edit and remove.
// =====================================================================

export const landingDefaults = {
  hero: {
    eyebrow: 'YOUTH-LED. PURPOSE-DRIVEN. BUILT FOR THE NEXT GENERATION.',
    titleLead: 'The Future of Tech Needs More',
    titleAccent: 'Girls Who Dare to Solve Big Problems.',
    tagline: "Talent has no gender. Opportunity shouldn't either.",
    intro1:
      'Informatix Girls is a youth-led initiative empowering girls and gender-diverse youth to discover their potential in computer science and competitive programming.',
    intro2:
      'Through coding workshops, competitions, and mentorship, we help girls build confidence, develop problem-solving skills, and reach their full potential.',
    primaryCta: 'Join Informatix Garden →',
    secondaryCta: 'Explore Our Programs',
    footnote: 'No experience needed. Just curiosity, determination, and the courage to begin.',
    image1: '/images/hero-group.jpg',
    image1Alt: 'Informatix Girls students and instructors together in an online bootcamp session',
    image2: '/images/hero-three-weeks-in.jpg',
    image2Alt: 'Three weeks in: from little to no coding to solving CCC problems. 40+ girls enrolled, 9+ hours of training, 20+ executives',
  },
  audience: {
    students: {
      label: 'Students (Gr. 6–12)',
      badge: 'Beginner-Friendly Pathway',
      copy: 'No prior coding experience needed. Learn Python and C++, solve weekly DMOJ & LeetCode problem sets, earn points, and build confidence for contests like the CCC.',
      cta: 'Start Learning Free',
    },
    volunteers: {
      label: 'Volunteer With Us',
      badge: 'High School & University Students',
      copy: 'High school and university students can volunteer to create coding lessons, lead workshops, organize events, and handle logistics. Join our youth-led team and help make competitive programming welcoming for every learner.',
      cta: 'Apply',
    },
    partners: {
      label: 'Partners & Sponsors',
      badge: 'Schools, Libraries & Sponsors',
      copy: 'Collaborate with Informatix Girls to host coding workshops, guest speaker sessions, and community initiatives in Canada and around the world.',
      cta: 'Support Informatix Girls',
    },
  },
  mission: {
    title: 'Breaking barriers and building future leaders.',
    p1: 'The future of technology will be shaped by those who can think critically, solve complex problems, and challenge what seems impossible.',
    p2: 'Yet too many talented girls never discover their potential in competitive programming because they lack exposure, encouragement, or access to the right opportunities.',
    p3: 'Informatix Girls exists to change that. We are building a community where girls are encouraged to think boldly, challenge themselves, compete confidently, and recognize that they belong in the world of computer science.',
    p4: 'Our mission goes beyond teaching students how to code. We want to develop problem-solvers who become innovators, mentors, and leaders.',
    stats: [
      { value: '100%', label: 'Free Access', text: 'Workshops, courses, and problem sets with zero cost barriers.' },
      { value: 'Gr 6–12', label: 'Structured Growth', text: 'Progress from Beginner to Medium and Advanced at your pace.' },
      { value: '40+', label: 'Students in Canada and beyond', text: 'Learning, practising and competing together.' },
      { value: '20+', label: 'Executives & volunteers', text: 'A youth-led team running workshops, courses and events.' },
    ],
  },
  pillars: {
    title: 'Discover your potential and challenge your limits.',
    intro:
      "Whether you're writing your first line of code or preparing for your next programming competition, Informatix Girls provides opportunities to learn, grow, and succeed.",
    items: [
      {
        label: '1. Learn With Confidence',
        tag: 'Live & Guided Learning',
        metric: 'Beginner → Olympiad Ready',
        title: 'Learn With Confidence',
        desc: 'Build a strong foundation in programming, algorithms, and computational thinking through engaging workshops and guided learning experiences.',
        bullets: [
          'Hands-on workshops tailored for students with zero prior contest experience',
          'Guest speakers & Q&As sharing real journeys in computer science and contests',
          'Structured courses combining video lessons, judge problems, and timed contests',
        ],
        calloutTag: 'INFORMATIX GIRLS TRACK',
        calloutTitle: 'Demystifying Competitive Programming',
        calloutText: 'Students learn how to read problem constraints, trace examples, and build confidence without feeling overwhelmed.',
        calloutCta: 'Join the Next Session →',
        photo: '',
        photoAlt: '',
      },
      {
        label: '2. Challenge Yourself',
        tag: 'Problem Solving & Contests',
        metric: 'DMOJ · LeetCode · CCC',
        title: 'Challenge Yourself',
        desc: 'Put your skills into action through coding challenges, problem-solving sessions, and preparation for competitions such as the Canadian Computing Competition (CCC).',
        bullets: [
          'Opt into problem sets with deadlines and check off solved DMOJ/LeetCode problems',
          'Unlock lessons sequentially and earn Completion (>50%) or Distinction (80%+) certificates',
          'Track points, levels, top badges, and leaderboards from your Home Dashboard',
        ],
        calloutTag: 'INFORMATIX GARDEN HUB',
        calloutTitle: 'Grow at Your Own Pace',
        calloutText: 'Every student levels up through points earned from practice sets, workshops, and contests.',
        calloutCta: 'Explore Garden →',
        photo: '',
        photoAlt: '',
      },
      {
        label: '3. Grow Together',
        tag: 'Peer & Mentor Network',
        metric: 'Welcoming & Inclusive',
        title: 'Grow Together',
        desc: 'Connect with students who share your interests, learn from experienced mentors, and become part of a community that celebrates curiosity, perseverance, and achievement.',
        bullets: [
          'Learn alongside peers in Grades 6–12 who share curiosity and growth goals',
          'Celebrate Student of the Month spotlights, recaps, and community news',
          'Connect with organizers and mentors who make asking questions easy',
        ],
        calloutTag: '',
        calloutTitle: '',
        calloutText: '',
        calloutCta: '',
        photo: '',
        photoAlt: 'Informatix Girls community',
      },
      {
        label: '4. Become a Leader',
        tag: 'Youth Leadership',
        metric: 'Learner → Mentor → Leader',
        title: 'Become a Leader',
        desc: 'As you develop your skills, discover opportunities to mentor others, lead initiatives, organize events, and inspire the next generation of programmers.',
        bullets: [
          'Mentor other students as they start their coding journey',
          'Lead initiatives and help organize workshops and events',
          'Inspire the next generation of programmers',
        ],
        calloutTag: '',
        calloutTitle: '',
        calloutText: '',
        calloutCta: '',
        photo: '',
        photoAlt: 'Informatix Girls student leaders',
      },
    ],
  },
  garden: {
    eyebrow: 'Introducing Informatix Garden',
    title: 'Your Journey From Curious Beginner to Confident Problem-Solver Starts Here.',
    lead: 'Every great programmer starts somewhere.',
    p1: 'Informatix Garden is our interactive learning platform designed to help students build their programming skills, challenge themselves, and discover how far their curiosity can take them.',
    p2: "Whether you're learning your first algorithm or tackling complex competition problems, Informatix Garden provides a structured pathway to help you move forward, one challenge at a time.",
    cta: 'Start Your Learning Journey',
    stagesTitle: 'Learn. Practice. Compete. Grow.',
    stages: [
      { title: 'Learn', text: 'Master essential programming concepts through guided lessons and structured learning pathways.' },
      { title: 'Practice', text: 'Strengthen your problem-solving abilities with curated challenges on platforms such as DMOJ and LeetCode.' },
      { title: 'Compete', text: 'Prepare for programming competitions, test your knowledge, and build confidence under challenging conditions.' },
      { title: 'Grow', text: 'Track your progress, celebrate achievements, and unlock new learning opportunities as your skills develop.' },
    ],
    closingTitle: 'Every Challenge Makes You Stronger.',
    closingText:
      "Success in competitive programming isn't about getting every answer right the first time. It's about learning to think differently, persevering through difficult problems, and discovering what you're capable of achieving.",
  },
  news: { title: 'Latest News', intro: 'Student of the Month spotlights, workshop recaps, and platform updates.' },
  events: { title: 'Past Events', intro: 'Photos, video highlights, and summaries from recent Informatix Girls sessions.' },
  partners: {
    title: 'Partners & Sponsors',
    intro: 'We collaborate with libraries, student hackathons, and coding competitions that help expand free access to computer science.',
    cta: 'Support Informatix Girls',
  },
  faq: { title: 'Frequently Asked Questions' },
  footer: {
    about: 'Empowering girls and gender-diverse youth in Grades 6–12 through workshops, Informatix Garden, and a supportive competitive programming community.',
    tagline: 'Closing the competitive programming gap',
  },
};

export type LandingContent = typeof landingDefaults;

/**
 * Lay saved (draft or published) content over the defaults. Only keys and
 * types that exist in the defaults are taken, so old or malformed saved data
 * can never break the page. Lists of objects (stats, pillars, stages) keep the
 * default length; lists of text (bullets) are replaced as a whole.
 */
export function mergeContent<T>(defaults: T, saved: unknown): T {
  if (Array.isArray(defaults)) {
    if (!Array.isArray(saved)) return defaults;
    if (defaults.every((d) => typeof d === 'string')) {
      const items = saved.filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, 500));
      return (items.length ? items.slice(0, 12) : defaults) as T;
    }
    return defaults.map((d, i) => mergeContent(d, saved[i])) as T;
  }
  if (defaults && typeof defaults === 'object') {
    const src = saved && typeof saved === 'object' && !Array.isArray(saved) ? (saved as Record<string, unknown>) : {};
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(defaults as Record<string, unknown>)) out[k] = mergeContent(v, src[k]);
    return out as T;
  }
  if (typeof defaults === 'string') return (typeof saved === 'string' ? saved : defaults) as T;
  return defaults;
}

export function resolveContent(saved: unknown): LandingContent {
  return mergeContent(landingDefaults, saved);
}

// ---------------------------------------------------------------------
// What the admin editor shows, section by section. `path` points into the
// content above (numbers are list positions).
// ---------------------------------------------------------------------
export type FieldKind = 'text' | 'textarea' | 'lines' | 'image';
export type Field = { path: string; label: string; kind: FieldKind; help?: string };
export type Section = { key: string; title: string; groups: { title?: string; fields: Field[] }[] };

const t = (path: string, label: string, help?: string): Field => ({ path, label, kind: 'text', help });
const ta = (path: string, label: string, help?: string): Field => ({ path, label, kind: 'textarea', help });
const img = (path: string, label: string, help?: string): Field => ({ path, label, kind: 'image', help });

export const editorSections: Section[] = [
  {
    key: 'hero',
    title: 'Hero',
    groups: [
      {
        fields: [
          t('hero.eyebrow', 'Small line above the title'),
          t('hero.titleLead', 'Title (first part)'),
          t('hero.titleAccent', 'Title (highlighted part)', 'Shown in the pink-to-blue colour.'),
          t('hero.tagline', 'Tagline'),
          ta('hero.intro1', 'Paragraph 1'),
          ta('hero.intro2', 'Paragraph 2'),
          t('hero.primaryCta', 'Main button', 'Opens the Join Informatix Garden pop-up.'),
          t('hero.secondaryCta', 'Second button', 'Scrolls to the programs section.'),
          t('hero.footnote', 'Small line under the buttons'),
        ],
      },
      {
        title: 'Photos',
        fields: [
          img('hero.image1', 'Top photo (wide)'),
          t('hero.image1Alt', 'Top photo description', 'For screen readers: describe what is in the photo.'),
          img('hero.image2', 'Second photo (below)'),
          t('hero.image2Alt', 'Second photo description'),
        ],
      },
    ],
  },
  {
    key: 'audience',
    title: 'Who are you? box',
    groups: (['students', 'volunteers', 'partners'] as const).map((k, i) => ({
      title: ['Students tab', 'Volunteer tab', 'Partners & Sponsors tab'][i],
      fields: [
        t(`audience.${k}.label`, 'Tab name'),
        t(`audience.${k}.badge`, 'Badge'),
        ta(`audience.${k}.copy`, 'Text'),
        t(`audience.${k}.cta`, 'Button', ['Opens the sign-up pop-up.', 'Opens the volunteer email pop-up.', 'Opens the partner email pop-up.'][i]),
      ],
    })),
  },
  {
    key: 'mission',
    title: 'Mission',
    groups: [
      { fields: [t('mission.title', 'Heading'), ta('mission.p1', 'Paragraph 1'), ta('mission.p2', 'Paragraph 2'), ta('mission.p3', 'Paragraph 3'), ta('mission.p4', 'Closing paragraph (bold)')] },
      ...[0, 1, 2, 3].map((i) => ({
        title: `Card ${i + 1}`,
        fields: [t(`mission.stats.${i}.value`, 'Big number'), t(`mission.stats.${i}.label`, 'Label'), t(`mission.stats.${i}.text`, 'Description')],
      })),
    ],
  },
  {
    key: 'pillars',
    title: 'Programs (4 pillars)',
    groups: [
      { fields: [t('pillars.title', 'Heading'), ta('pillars.intro', 'Intro')] },
      ...[0, 1, 2, 3].map((i) => ({
        title: `Pillar ${i + 1}`,
        fields: [
          t(`pillars.items.${i}.label`, 'Tab name'),
          t(`pillars.items.${i}.tag`, 'Tag'),
          t(`pillars.items.${i}.metric`, 'Small orange line'),
          t(`pillars.items.${i}.title`, 'Title'),
          ta(`pillars.items.${i}.desc`, 'Description'),
          { path: `pillars.items.${i}.bullets`, label: 'Bullet points', kind: 'lines' as const, help: 'One per line.' },
          ...(i < 2
            ? [
                t(`pillars.items.${i}.calloutTag`, 'Dark box: small label'),
                t(`pillars.items.${i}.calloutTitle`, 'Dark box: title'),
                ta(`pillars.items.${i}.calloutText`, 'Dark box: text'),
                t(`pillars.items.${i}.calloutCta`, 'Dark box: button', i === 0 ? 'Opens the sign-up pop-up.' : 'Scrolls to Informatix Garden.'),
              ]
            : [img(`pillars.items.${i}.photo`, 'Photo'), t(`pillars.items.${i}.photoAlt`, 'Photo description')]),
        ],
      })),
    ],
  },
  {
    key: 'garden',
    title: 'Informatix Garden',
    groups: [
      {
        fields: [
          t('garden.eyebrow', 'Small line above the heading'),
          t('garden.title', 'Heading'),
          t('garden.lead', 'Bold line'),
          ta('garden.p1', 'Paragraph 1'),
          ta('garden.p2', 'Paragraph 2'),
          t('garden.cta', 'Button', 'Opens the sign-up pop-up.'),
        ],
      },
      {
        title: 'Four steps',
        fields: [
          t('garden.stagesTitle', 'Heading'),
          ...[0, 1, 2, 3].flatMap((i) => [t(`garden.stages.${i}.title`, `Step ${i + 1} title`), ta(`garden.stages.${i}.text`, `Step ${i + 1} text`)]),
        ],
      },
      { title: 'Closing box', fields: [t('garden.closingTitle', 'Title'), ta('garden.closingText', 'Text')] },
    ],
  },
  {
    key: 'headings',
    title: 'News, events, partners, FAQ, footer',
    groups: [
      { title: 'Latest News', fields: [t('news.title', 'Heading'), t('news.intro', 'Description')] },
      { title: 'Past Events', fields: [t('events.title', 'Heading'), t('events.intro', 'Description')] },
      { title: 'Partners & Sponsors', fields: [t('partners.title', 'Heading'), ta('partners.intro', 'Description'), t('partners.cta', 'Button', 'Opens the partner email pop-up.')] },
      { title: 'FAQ', fields: [t('faq.title', 'Heading')] },
      { title: 'Footer', fields: [ta('footer.about', 'About text'), t('footer.tagline', 'Line next to the privacy link')] },
    ],
  },
];

export function getPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string, unknown>)[k]), obj);
}

/** Returns a copy of `obj` with `value` written at `path` (creating objects/arrays on the way). */
export function setPath<T>(obj: T, path: string, value: unknown): T {
  const keys = path.split('.');
  const root: unknown = Array.isArray(obj) ? [...obj] : { ...(obj as object) };
  let cur = root as Record<string, unknown>;
  keys.forEach((k, i) => {
    if (i === keys.length - 1) {
      cur[k] = value;
      return;
    }
    const nextIsIndex = /^\d+$/.test(keys[i + 1]);
    const existing = cur[k];
    const copy = Array.isArray(existing) ? [...existing] : existing && typeof existing === 'object' ? { ...(existing as object) } : nextIsIndex ? [] : {};
    cur[k] = copy;
    cur = copy as Record<string, unknown>;
  });
  return root as T;
}

/** Image references the site accepts: an uploaded https file or one of its own /images files. */
export function isImageRef(v: string) {
  return /^https:\/\//i.test(v) || /^\/images\/[a-z0-9._-]+\.(png|jpe?g|webp|gif)$/i.test(v);
}

// ---------------------------------------------------------------------
// Shapes returned by get_landing()
// ---------------------------------------------------------------------
export type LandingCard = {
  id: string;
  kind: 'news' | 'event';
  tag: string;
  date_label: string;
  title: string;
  summary: string;
  cta_label: string;
  link_url: string | null;
  image_url: string | null;
  image_alt: string;
  youtube_url: string | null;
  has_details: boolean;
};
export type Partner = { id: string; name: string; description: string; logo_url: string | null; website_url: string | null };
export type Faq = { id: string; question: string; answer: string };
export type LandingData = {
  content: LandingContent;
  contactEmail: string;
  consentUrl?: string;
  cards: LandingCard[];
  partners: Partner[];
  faqs: Faq[];
};
