import type { Badge, Level, Settings } from '@/lib/types';

export const LEVEL_LABEL: Record<Level, string> = {
  beginner: 'Beginner',
  medium: 'Medium',
  advanced: 'Advanced',
};

export const PROVINCES = [
  'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador',
  'Northwest Territories', 'Nova Scotia', 'Nunavut', 'Ontario', 'Prince Edward Island',
  'Quebec', 'Saskatchewan', 'Yukon',
];

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

/** Progress towards the next level, 0-100. */
export function levelProgress(points: number, s: Pick<Settings, 'level_medium_points' | 'level_advanced_points'>) {
  if (points >= s.level_advanced_points) return { next: null as Level | null, needed: 0, pct: 100 };
  if (points >= s.level_medium_points) {
    const span = Math.max(1, s.level_advanced_points - s.level_medium_points);
    return {
      next: 'advanced' as Level,
      needed: s.level_advanced_points - points,
      pct: Math.round(((points - s.level_medium_points) / span) * 100),
    };
  }
  const span = Math.max(1, s.level_medium_points);
  return { next: 'medium' as Level, needed: s.level_medium_points - points, pct: Math.round((points / span) * 100) };
}

export function badgeRule(b: Pick<Badge, 'criteria' | 'threshold'>) {
  const n = b.threshold;
  switch (b.criteria) {
    case 'points':
      return n === 0 ? 'Join the platform' : `Reach ${n} points`;
    case 'problem_sets_completed':
      return `Complete ${n} problem set${n === 1 ? '' : 's'}`;
    case 'courses_completed':
      return `Finish ${n} course${n === 1 ? '' : 's'}`;
    case 'events_attended':
      return `Attend ${n} event${n === 1 ? '' : 's'}`;
    case 'distinctions':
      return `Earn ${n} Distinction certificate${n === 1 ? '' : 's'}`;
    default:
      return 'Awarded by the team';
  }
}

/** Extract a YouTube video id from the common URL shapes. */
export function youtubeId(url: string): string | null {
  const ok = (id: string | null | undefined) => (id && /^[\w-]{6,20}$/.test(id) ? id : null);
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return ok(u.pathname.slice(1).split('/')[0]);
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') return ok(u.searchParams.get('v'));
      const m = u.pathname.match(/^\/(embed|shorts|live)\/([\w-]{6,20})/);
      if (m) return m[2];
    }
  } catch {
    return null;
  }
  return null;
}

export function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export function initials(first: string, last?: string) {
  return ((first?.[0] ?? '') + (last?.[0] ?? '')).toUpperCase() || '?';
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'post';
}

export function displayName(p: { nickname: string | null; first_name: string; last_name: string }) {
  return p.nickname?.trim() || `${p.first_name} ${p.last_name}`;
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}
