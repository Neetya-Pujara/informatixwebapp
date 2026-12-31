import { requireAdmin } from '@/lib/auth';
import type { Profile } from '@/lib/types';
import { splitLocation } from '@/lib/countries';

// Spreadsheet apps run cells starting with = + - @ as formulas; prefix them so they show as text.
function cell(v: unknown) {
  let s = Array.isArray(v) ? v.join('; ') : v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('profiles').select('*').order('created_at');
  const rows = (data ?? []) as Profile[];
  const questions = Array.from(new Set(rows.flatMap((r) => (r.signup_answers ?? []).map((a) => a.question))));
  const header = ['First name', 'Last name', 'Nickname', 'Email', 'Pronouns', 'Grade', 'City', 'Province / territory', 'Country', 'Points', 'Level', 'Parental consent', 'Joined', ...questions];
  const lines = [header.map(cell).join(',')];
  for (const r of rows) {
    const byQ = new Map((r.signup_answers ?? []).map((a) => [a.question, a.answer]));
    lines.push([
      r.first_name, r.last_name, r.nickname, r.email, r.pronouns, r.grade, r.city, splitLocation(r.province).province, splitLocation(r.province).country, r.points, r.level,
      r.parental_consent ? 'yes' : 'no', r.created_at, ...questions.map((q) => byQ.get(q)),
    ].map(cell).join(','));
  }
  return new Response('﻿' + lines.join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="informatix-students-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
