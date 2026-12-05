// =====================================================================
// Public website content. Edit text here; no other file needs to change.
// Photos: put image files in /public/images and set the path, e.g.
//   heroImage: '/images/hero.jpg'
// Any photo left as null shows a branded placeholder instead.
// =====================================================================

export const contactEmail = 'informatixgirls@gmail.com';

export const site = {
  hero: {
    badge: '✦ 100% free · Open across Canada',
    titleBefore: 'Girls belong at the ',
    titleAccent: 'top',
    titleAfter: ' of the leaderboard.',
    text: 'We run bootcamps, contests, and a community that take girls from zero coding experience to competing confidently in competitive programming — no background required.',
    image: null as string | null,
  },
  stats: [
    { value: '0 →', label: 'zero experience required' },
    { value: '4 weeks', label: 'from beginner to CCC-ready' },
    { value: 'Free', label: 'no fees, ever' },
    { value: 'Canada-wide', label: 'open to all provinces' },
  ],
  why: {
    title: 'Why we exist',
    text: "Competitive programming is one of the clearest signals of top-tier problem-solving in tech — and it's still overwhelmingly male. We're training the next generation of girls to compete and win, taught by instructors who've done it themselves.",
    note: 'The CCC is the Canadian Computing Competition, run every February by the University of Waterloo.',
    image: null as string | null,
  },
  programs: {
    intro: 'Every cohort is free, beginner-friendly, and built to end in a real contest result.',
    items: [
      {
        tag: 'Open for signup',
        title: 'The August Bootcamp',
        text: 'A 4-week program, one 2-hour session per week, taking you from zero coding background to competing confidently in the CCC.',
        facts: ['Grades 6–12', '4 × 2hr weekly', 'Free'],
        cta: 'Sign up for August Bootcamp →',
        image: null as string | null,
      },
      {
        tag: 'Info session',
        title: 'Monthly Info Sessions',
        text: 'A casual, no-pressure hour to learn what competitive programming actually is and meet instructors.',
        facts: ['1hr virtual', 'Free'],
        cta: 'Reserve a spot →',
        image: null as string | null,
      },
    ],
  },
  impact: {
    intro: "Numbers tell part of the story. The girls who've been through our programs tell the rest.",
    // Set value to a number or short text (e.g. '120+') to show the card. Leave null to hide it.
    stats: [
      { value: null as string | null, label: 'Girls trained since founding' },
      { value: null as string | null, label: 'CCC contest entries from alumni' },
      { value: null as string | null, label: 'Provinces reached' },
    ],
    // Add real quotes here. Empty list = section hidden.
    testimonials: [] as { quote: string; name: string; detail: string; image: string | null }[],
  },
  team: {
    title: "Led by Canada's top female tech talent",
    intro: 'Ranked among the top female CCC Senior contestants in Canada.',
    members: [
      { name: 'Neetya Pujara', role: 'Founder & CEO', image: null as string | null },
      { name: 'Felicia Aung', role: 'Bootcamp Instructor', image: null as string | null },
      { name: 'Leah Chen', role: 'Web Development Lead', image: null as string | null },
      { name: 'Rachel Dai', role: 'Bootcamp Instructor', image: null as string | null },
      { name: 'Aabha Patil', role: 'Finance Lead', image: null as string | null },
      { name: 'Anjali Rayaprolu', role: 'Front-End Developer', image: null as string | null },
      { name: 'Freya Mannisto', role: 'Community Engagement Lead', image: null as string | null },
      { name: 'Hargun Kaur', role: 'Marketing Lead', image: null as string | null },
    ],
  },
  partners: {
    intro: 'Organizations that help make every bootcamp free.',
    // Logos: [{ name: 'Org name', image: '/images/org.png' }]
    logos: [] as { name: string; image: string }[],
    featured: [
      {
        tag: 'Community Partner',
        name: 'Aurora Public Library',
        text: 'Hosts info sessions and local bootcamp meetups.',
        image: null as string | null,
      },
    ],
  },
  involved: {
    intro: "There's a way in whether you're a student, a mentor, a parent, or an organization.",
    cards: [
      { who: 'For students', title: 'Join a bootcamp', text: 'No experience needed.', cta: 'Sign up', href: '/login' },
      { who: 'For mentors', title: 'Volunteer to teach', text: 'Share your experience.', cta: 'Apply', href: `mailto:${'informatixgirls@gmail.com'}?subject=Volunteering` },
      { who: 'For sponsors', title: 'Fund a bootcamp', text: 'Keep it free for everyone.', cta: 'Sponsor', href: `mailto:${'informatixgirls@gmail.com'}?subject=Sponsorship` },
      { who: 'For orgs', title: 'Partner with us', text: 'Bring a bootcamp to your city.', cta: 'Partner', href: `mailto:${'informatixgirls@gmail.com'}?subject=Partnership` },
    ],
  },
  contact: {
    intro: "We'd love to hear from you — students, parents, mentors, and partners alike.",
    instagram: { handle: '@informatixgirls', url: 'https://www.instagram.com/informatixgirls/' },
    // Add the full LinkedIn page URL to make this a link.
    linkedin: { name: 'Informatix Girls', url: null as string | null },
    image: null as string | null,
  },
};
