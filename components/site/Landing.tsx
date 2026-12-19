'use client';

/* eslint-disable @next/next/no-img-element -- images may be uploaded files on Supabase Storage */
import Link from 'next/link';
import { useState } from 'react';
import type { LandingCard, LandingData } from '@/content/landing';
import { youtubeId } from '@/lib/utils';
import { useDialogs } from './Dialogs';

const H2 = 'text-[36px] font-extrabold leading-tight tracking-[-.02em]';

// Rotating colour sets for cards, as in the design.
const NEWS_STYLES = [
  { tag: 'bg-ember text-white', border: 'border-pink-light' },
  { tag: 'bg-violet-soft text-violet', border: 'border-violet-line' },
  { tag: 'bg-lime text-leaf', border: 'border-[#BAE6FD]' },
];
const EVENT_STYLES = [
  { tag: 'bg-pink-soft text-[#9D174D]', border: 'border-violet-line' },
  { tag: 'bg-lime text-leaf', border: 'border-[#BAE6FD]' },
];
const STAT_STYLES = [
  'bg-pink-soft border-pink-light text-pink-deep',
  'bg-violet-soft border-violet-line text-violet',
  'bg-sky-soft border-[#BAE6FD] text-sky-deep',
  'bg-lime border-[#A7F3D0] text-leaf',
];
const PILLAR_TAGS = ['bg-pink-soft text-[#9D174D]', 'bg-sun text-[#9A3412]', 'bg-violet-soft text-violet', 'bg-lime text-leaf'];
const STAGE_STYLES = [
  { border: 'border-violet-line', num: 'text-violet' },
  { border: 'border-pink-light', num: 'text-pink-deep' },
  { border: 'border-[#FED7AA]', num: 'text-ember' },
  { border: 'border-[#A7F3D0]', num: 'text-leaf' },
];
const AUD_BADGES = { students: 'bg-pink-soft text-[#9D174D]', volunteers: 'bg-lime text-leaf', partners: 'bg-violet-soft text-violet' };

export function Landing({ data }: { data: LandingData }) {
  const { content: c, cards, partners, faqs } = data;
  const { openSignup, openContact } = useDialogs();
  const [aud, setAud] = useState<'students' | 'volunteers' | 'partners'>('students');
  const [pillar, setPillar] = useState(0);
  const [faqOpen, setFaqOpen] = useState(0);
  const news = cards.filter((x) => x.kind === 'news');
  const events = cards.filter((x) => x.kind === 'event');
  const a = c.audience[aud];
  const p = c.pillars.items[pillar];
  const audAction = aud === 'students' ? openSignup : () => openContact(aud === 'volunteers' ? 'volunteer' : 'partner');

  return (
    <main id="top">
      {/* ---------------- Hero ---------------- */}
      <section className="bg-hero text-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-12 px-4 pb-28 pt-20 sm:px-8">
          <div className="min-w-0 max-w-[680px] flex-[1_1_520px]">
            <p className="mb-[18px] text-[13px] font-extrabold tracking-[.12em] text-pink-light">{c.hero.eyebrow}</p>
            <h1 className="mb-6 text-[40px] font-extrabold leading-[1.1] tracking-[-.02em] sm:text-[60px]">
              {c.hero.titleLead}{' '}
              <span className="bg-[linear-gradient(90deg,#F9A8D4,#F5D0FE,#7DD3FC)] bg-clip-text text-transparent">{c.hero.titleAccent}</span>
            </h1>
            <p className="mb-4 text-xl font-bold">{c.hero.tagline}</p>
            <p className="mb-3 max-w-[672px] text-lg leading-[1.65] text-violet-soft">{c.hero.intro1}</p>
            <p className="mb-8 max-w-[672px] text-lg leading-[1.65] text-violet-soft">{c.hero.intro2}</p>
            <div className="flex flex-wrap gap-3.5">
              <button type="button" onClick={openSignup} className="rounded-xl bg-brand px-6 py-[15px] font-bold">{c.hero.primaryCta}</button>
              <a href="#about" className="rounded-xl border border-pink-light/40 bg-white/5 px-6 py-3.5 font-bold">{c.hero.secondaryCta}</a>
            </div>
            <p className="mt-5 text-sm text-pink-light">{c.hero.footnote}</p>
          </div>
          {(c.hero.image1 || c.hero.image2) && (
            <div className="mx-auto flex min-w-0 max-w-[560px] flex-[1_1_420px] flex-col gap-5 self-stretch">
              {c.hero.image1 && (
                <img src={c.hero.image1} alt={c.hero.image1Alt}
                  className="block h-auto w-full rounded-2xl border-[3px] border-pink-light/55 object-contain shadow-[0_20px_50px_rgba(0,0,0,.35)]" />
              )}
              {c.hero.image2 && (
                <img src={c.hero.image2} alt={c.hero.image2Alt}
                  className="mx-auto block h-auto max-h-[400px] w-auto max-w-full rounded-2xl border-[3px] border-pink-light/55 object-contain shadow-[0_20px_50px_rgba(0,0,0,.35)]" />
              )}
            </div>
          )}
        </div>
      </section>

      {/* ---------------- Who are you? ---------------- */}
      <div className="relative mx-auto -mt-14 max-w-[1040px] px-4 sm:px-8">
        <div className="rounded-2xl border border-violet-line bg-white p-6 shadow-soft">
          <div role="tablist" aria-label="Who are you?" className="mb-4 flex flex-wrap gap-2 border-b border-violet-soft pb-4">
            {(['students', 'volunteers', 'partners'] as const).map((k) => (
              <button key={k} role="tab" aria-selected={aud === k} onClick={() => setAud(k)}
                className={`rounded-xl px-4 py-[9px] text-sm font-semibold ${aud === k ? 'bg-brand text-white' : 'bg-violet-soft text-purple'}`}>
                {c.audience[k].label}
              </button>
            ))}
          </div>
          <div role="tabpanel" className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex-[1_1_520px]">
              <span className={`mb-2 inline-block rounded-full px-2.5 py-[3px] text-xs font-bold ${AUD_BADGES[aud]}`}>{a.badge}</span>
              <p className="text-base leading-relaxed text-dusty">{a.copy}</p>
            </div>
            <button type="button" onClick={audAction} className="rounded-xl bg-ember px-4 py-2.5 text-sm font-bold text-white">{a.cta}</button>
          </div>
        </div>
      </div>

      {/* ---------------- Mission ---------------- */}
      <section id="mission" className="bg-[linear-gradient(180deg,#FAF7FF,#FDE8F3,#EDE4FF)]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-10 px-4 py-24 sm:px-8">
          <div className="min-w-0 flex-[1_1_480px]">
            <h2 className={`mb-4 ${H2}`}>{c.mission.title}</h2>
            {[c.mission.p1, c.mission.p2, c.mission.p3].map((t, i) => (
              <p key={i} className="mb-3.5 leading-relaxed text-dusty">{t}</p>
            ))}
            <p className="font-semibold leading-relaxed">{c.mission.p4}</p>
          </div>
          <div className="grid min-w-0 flex-[1_1_480px] grid-cols-2 gap-4">
            {c.mission.stats.map((s, i) => (
              <div key={i} className={`rounded-2xl border p-[22px] ${STAT_STYLES[i]}`}>
                <p className="mb-2 font-mono text-[30px] font-bold">{s.value}</p>
                <p className="mb-1 text-sm font-bold text-purple">{s.label}</p>
                <p className="text-xs leading-relaxed text-dusty">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Four pillars ---------------- */}
      <section id="about" className="bg-[linear-gradient(180deg,#EDE4FF,#DDD6FE,#D1FAE5)]">
        <div className="mx-auto max-w-[1280px] px-4 py-24 sm:px-8">
          <h2 className={`mb-3 ${H2}`}>{c.pillars.title}</h2>
          <p className="mb-10 max-w-[672px] text-dusty">{c.pillars.intro}</p>
          <div role="tablist" aria-label="Our programs" className="mb-8 flex flex-wrap gap-3">
            {c.pillars.items.map((it, i) => (
              <button key={i} role="tab" aria-selected={pillar === i} onClick={() => setPillar(i)}
                className={`rounded-xl px-5 py-3 text-sm font-semibold ${pillar === i ? 'bg-brand text-white' : 'border border-violet-edge bg-white'}`}>
                {it.label}
              </button>
            ))}
          </div>
          <div role="tabpanel" className="flex flex-wrap items-center gap-8 rounded-2xl border border-violet-line bg-white p-6 shadow-[0_8px_24px_rgba(124,58,237,.08)] sm:p-10">
            <div className="flex-[7_1_420px]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${PILLAR_TAGS[pillar]}`}>{p.tag}</span>
                <span className="font-mono text-xs font-bold text-ember">{p.metric}</span>
              </div>
              <h3 className="mb-2.5 mt-3.5 text-[30px] font-extrabold">{p.title}</h3>
              <p className="mb-3.5 leading-[1.65] text-dusty">{p.desc}</p>
              <ul className="flex flex-col gap-2.5 text-sm">
                {p.bullets.map((b, i) => (
                  <li key={i} className="flex items-center gap-2.5">
                    <span aria-hidden className="flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full bg-lime text-xs font-extrabold text-leaf">✓</span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-[5_1_320px]">
              {pillar < 2 ? (
                <div className="rounded-2xl bg-hero-soft p-6 text-white">
                  <p className="mb-2.5 font-mono text-xs font-bold text-pink-light">{p.calloutTag}</p>
                  <p className="mb-2 text-lg font-extrabold">{p.calloutTitle}</p>
                  <p className="mb-4 text-sm leading-relaxed text-violet-soft">{p.calloutText}</p>
                  {pillar === 0 ? (
                    <button type="button" onClick={openSignup} className="block w-full rounded-xl bg-ember p-[11px] text-center text-sm font-bold">{p.calloutCta}</button>
                  ) : (
                    <a href="#garden" className="block rounded-xl bg-ember p-[11px] text-center text-sm font-bold">{p.calloutCta}</a>
                  )}
                </div>
              ) : p.photo ? (
                <img src={p.photo} alt={p.photoAlt} className="h-60 w-full rounded-2xl object-cover" />
              ) : (
                <div aria-hidden className="flex h-60 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#FFE4F0,#F3E8FF,#E0F2FE)] font-mono text-5xl font-bold text-violet/30">&lt;/&gt;</div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Informatix Garden ---------------- */}
      <section id="garden" className="bg-[linear-gradient(180deg,#D1FAE5,#CCFBF1,#FCE7F3)]">
        <div className="mx-auto max-w-[1280px] px-4 py-24 sm:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-[768px]">
              <p className="eyebrow mb-3">{c.garden.eyebrow}</p>
              <h2 className={`mb-3 ${H2} leading-[1.2]`}>{c.garden.title}</h2>
              <p className="mb-2 text-lg font-bold">{c.garden.lead}</p>
              <p className="mb-2 leading-relaxed text-dusty">{c.garden.p1}</p>
              <p className="leading-relaxed text-dusty">{c.garden.p2}</p>
            </div>
            <button type="button" onClick={openSignup} className="rounded-xl bg-brand px-[18px] py-3 text-sm font-bold text-white">{c.garden.cta}</button>
          </div>
          <GardenPreview />
          <h3 className="mb-6 mt-12 text-[30px] font-extrabold tracking-[-.01em]">{c.garden.stagesTitle}</h3>
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
            {c.garden.stages.map((s, i) => (
              <div key={i} className={`rounded-2xl border bg-white p-[22px] ${STAGE_STYLES[i].border}`}>
                <p className={`mb-1.5 font-mono text-[13px] font-bold ${STAGE_STYLES[i].num}`}>0{i + 1}</p>
                <p className="mb-1.5 text-lg font-extrabold">{s.title}</p>
                <p className="text-sm leading-[1.55] text-dusty">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 rounded-2xl bg-hero-soft p-10 text-center text-white">
            <p className="mb-3 text-[28px] font-extrabold">{c.garden.closingTitle}</p>
            <p className="mx-auto max-w-[760px] leading-[1.7] text-violet-soft">{c.garden.closingText}</p>
          </div>
        </div>
      </section>

      {/* ---------------- News + past events ---------------- */}
      <section id="news" className="bg-[linear-gradient(180deg,#FCE7F3,#FFE4E6,#BAE6FD)]">
        {news.length > 0 && (
          <div className="mx-auto max-w-[1280px] px-4 pt-20 sm:px-8">
            <div className="mb-10">
              <h2 className={H2}>{c.news.title}</h2>
              <p className="mt-2 text-sm text-dusty">{c.news.intro}</p>
            </div>
            <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
              {news.map((n, i) => {
                const st = NEWS_STYLES[i % NEWS_STYLES.length];
                return (
                  <article key={n.id} className={`flex flex-col gap-2.5 rounded-2xl border bg-white p-6 ${st.border}`}>
                    <div className="flex items-center justify-between gap-3">
                      {n.tag && <span className={`rounded-full px-3 py-1 text-xs font-bold ${st.tag}`}>{n.tag}</span>}
                      <span className="font-mono text-xs font-semibold text-dusty">{n.date_label}</span>
                    </div>
                    {n.image_url && <img src={n.image_url} alt={n.image_alt} className="h-40 w-full rounded-xl object-cover" />}
                    <h3 className="text-lg font-extrabold leading-[1.35]">{n.title}</h3>
                    <p className="flex-1 text-sm leading-relaxed text-dusty">{n.summary}</p>
                    <CardLink card={n} fallback="Read more" />
                  </article>
                );
              })}
            </div>
          </div>
        )}
        {events.length > 0 && (
          <div className={`mx-auto max-w-[1280px] px-4 pb-20 sm:px-8 ${news.length ? 'pt-16' : 'pt-20'}`}>
            <div className="mb-10">
              <h2 className={H2}>{c.events.title}</h2>
              <p className="mt-2 text-sm text-dusty">{c.events.intro}</p>
            </div>
            <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(440px,100%),1fr))]">
              {events.map((e, i) => {
                const st = EVENT_STYLES[i % EVENT_STYLES.length];
                return (
                  <article key={e.id} className={`overflow-hidden rounded-2xl border bg-white ${st.border}`}>
                    <EventMedia card={e} />
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-3">
                        {e.tag && <span className={`rounded-full px-3 py-1 text-xs font-bold ${st.tag}`}>{e.tag}</span>}
                        <span className="font-mono text-xs font-semibold text-dusty">{e.date_label}</span>
                      </div>
                      <h3 className="mb-2 mt-3 text-xl font-extrabold">{e.title}</h3>
                      <p className="mb-3.5 text-sm leading-relaxed text-dusty">{e.summary}</p>
                      <CardLink card={e} fallback="View event" />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ---------------- Partners ---------------- */}
      <section id="partners" className="bg-[linear-gradient(180deg,#BAE6FD,#E0F2FE,#F3E8FF)]">
        <div className="mx-auto max-w-[1280px] px-4 py-20 sm:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <h2 className={`mb-2 ${H2}`}>{c.partners.title}</h2>
              <p className="max-w-[640px] text-dusty">{c.partners.intro}</p>
            </div>
            <button type="button" onClick={() => openContact('partner')} className="rounded-xl bg-brand px-[18px] py-3 text-sm font-bold text-white">{c.partners.cta}</button>
          </div>
          <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
            {partners.map((pt, i) => {
              const inner = (
                <>
                  <div className="flex items-center gap-4">
                    {pt.logo_url && <img src={pt.logo_url} alt={`${pt.name} logo`} className="h-14 w-auto max-w-[150px] flex-none object-contain" />}
                    <h3 className="text-lg font-extrabold">{pt.name}</h3>
                  </div>
                  {pt.description && <p className="mt-3.5 text-sm leading-relaxed text-dusty">{pt.description}</p>}
                </>
              );
              const cls = `block rounded-2xl border bg-white p-6 ${i % 2 ? 'border-pink-light' : 'border-violet-line'}`;
              return pt.website_url ? (
                <a key={pt.id} href={pt.website_url} target="_blank" rel="noopener noreferrer" className={`${cls} transition hover:shadow-soft`}>{inner}</a>
              ) : (
                <div key={pt.id} className={cls}>{inner}</div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section id="faq" className="bg-[linear-gradient(180deg,#F3E8FF,#EDE9FE,#3B1778)]">
        <div className="mx-auto max-w-[896px] px-4 py-24 sm:px-8">
          <h2 className={`mb-10 text-center ${H2}`}>{c.faq.title}</h2>
          <div className="flex flex-col gap-3">
            {faqs.map((q, i) => {
              const open = faqOpen === i;
              return (
                <div key={q.id} className="overflow-hidden rounded-2xl border border-violet-line bg-white">
                  <h3>
                    <button type="button" aria-expanded={open} aria-controls={`faq-${q.id}`} onClick={() => setFaqOpen(open ? -1 : i)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold">
                      {i + 1}. {q.question}
                      <span aria-hidden className="flex-none text-xl text-violet">{open ? '−' : '+'}</span>
                    </button>
                  </h3>
                  {open && <p id={`faq-${q.id}`} className="whitespace-pre-line px-6 pb-5 text-sm leading-relaxed text-dusty">{q.answer}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}

function CardLink({ card, fallback }: { card: LandingCard; fallback: string }) {
  const label = `${card.cta_label || fallback} →`;
  const cls = 'text-sm font-bold text-pink-deep hover:text-violet';
  if (card.has_details) return <Link href={`/highlights/${card.id}`} className={cls}>{label}</Link>;
  if (card.link_url) return <a href={card.link_url} target="_blank" rel="noopener noreferrer" className={cls}>{label}</a>;
  return null;
}

/** Photo, or a YouTube video that loads only when played (shows a preview image first). */
export function EventMedia({ card, height = 'h-52' }: { card: Pick<LandingCard, 'title' | 'image_url' | 'image_alt' | 'youtube_url'>; height?: string }) {
  const [playing, setPlaying] = useState(false);
  const vid = card.youtube_url ? youtubeId(card.youtube_url) : null;
  if (vid) {
    const poster = card.image_url || `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
    return (
      <div className={`relative ${height} bg-purple`}>
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0`}
            title={`${card.title} video`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${card.title}`} className="group absolute inset-0 block text-white">
            <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(22,13,51,.75),rgba(22,13,51,0)_55%)]" />
            <span className="absolute left-1/2 top-1/2 flex h-[60px] w-[60px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-violet shadow-[0_8px_24px_rgba(0,0,0,.35)] transition group-hover:scale-105">
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
            </span>
            <span className="absolute bottom-3 left-4 text-[13px] font-bold">▶ Watch the video · YouTube</span>
          </button>
        )}
      </div>
    );
  }
  if (card.image_url) {
    return (
      <div className={`relative ${height}`}>
        <img src={card.image_url} alt={card.image_alt} className="absolute inset-0 h-full w-full object-cover object-[center_35%]" />
      </div>
    );
  }
  return null;
}

/** Static picture of the student dashboard (illustration, not live data). */
function GardenPreview() {
  return (
    <div aria-hidden className="overflow-hidden rounded-2xl border border-violet-line bg-white shadow-[0_16px_40px_rgba(124,58,237,.1)]">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-night px-4 py-3 text-white">
        <span className="flex items-center gap-2">
          <span className="h-[11px] w-[11px] rounded-full bg-pink-hot" /><span className="h-[11px] w-[11px] rounded-full bg-[#F59E0B]" /><span className="h-[11px] w-[11px] rounded-full bg-[#10B981]" />
          <span className="ml-2 font-mono text-xs font-semibold text-pink-light">Informatix Garden</span>
        </span>
        <span className="flex gap-2 text-xs font-bold">
          <span className="rounded-full bg-violet px-2.5 py-1">Level: Beginner</span>
          <span className="rounded-full bg-ember px-2.5 py-1 font-mono">420 pts</span>
        </span>
      </div>
      <div className="flex flex-wrap gap-2 border-b border-violet-soft bg-[#FAF5FF] px-4 py-3 text-[13px]">
        <span className="rounded-xl bg-brand px-3.5 py-2 font-bold text-white">Home Dashboard</span>
        {['Attend (Events)', 'Practice (Problem Sets)', 'Learn (Courses & Contests)'].map((t) => (
          <span key={t} className="rounded-xl border border-violet-line bg-white px-3.5 py-[7px] font-semibold">{t}</span>
        ))}
      </div>
      <div className="flex flex-wrap gap-6 p-5 sm:p-8">
        <div className="flex flex-[2_1_480px] flex-col gap-4">
          <div className="rounded-2xl border border-pink-light bg-[linear-gradient(90deg,#FFE4F0,#F3E8FF,#E0F2FE)] p-[18px]">
            <div className="flex justify-between gap-3 text-[13px] font-semibold">
              <span>Progress to Medium Level (500 pts)</span>
              <span className="font-mono text-pink-deep">420 / 500 pts</span>
            </div>
            <div className="mt-2.5 h-3 rounded-full bg-white"><div className="h-full w-[84%] rounded-full bg-brand" /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-pink-light bg-[#FFF1F7] p-4">
              <span className="rounded-full bg-ember px-2.5 py-[3px] text-xs font-bold text-white">Latest Opportunity</span>
              <p className="mb-1 mt-2.5 font-extrabold">Winter Problem Solving Sprint</p>
              <p className="text-[13px] text-dusty">Earn +100 pts by completing 5 beginner array &amp; string tasks.</p>
            </div>
            <div className="rounded-2xl border border-violet-line bg-[#FAF5FF] p-4">
              <span className="rounded-full bg-leaf px-2.5 py-[3px] text-xs font-bold text-white">Top Badges</span>
              <p className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-[10px] border border-violet-line bg-white px-2.5 py-[5px]">First Sprout</span>
                <span className="rounded-[10px] border border-pink-light bg-white px-2.5 py-[5px]">Problem Solver</span>
              </p>
            </div>
          </div>
        </div>
        <div className="flex-[1_1_280px] rounded-2xl border border-violet-line bg-[#FAF5FF] p-[18px]">
          <p className="mb-3 text-xs font-extrabold uppercase tracking-[.08em] text-violet">Garden Leaderboard</p>
          {[
            ['#1', 'Maya_C', '680 pts', 'border-pink-light', 'text-ember', 'text-pink-deep'],
            ['#2', 'Priya_K', '510 pts', 'border-violet-line', 'text-dusty', 'text-violet'],
            ['#3', 'You (Beginner)', '420 pts', 'border-pink-hot', 'text-leaf', 'text-leaf'],
          ].map(([r, n, pts, b, rc, pc]) => (
            <p key={r} className={`mb-2 flex justify-between rounded-xl border bg-white px-3 py-[9px] text-sm font-semibold last:mb-0 ${b}`}>
              <span><span className={`mr-2 font-mono ${rc}`}>{r}</span>{n}</span>
              <span className={`font-mono text-xs font-bold ${pc}`}>{pts}</span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
