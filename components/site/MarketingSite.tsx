'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/Logo';
import { PhotoSlot } from '@/components/site/PhotoSlot';
import { HeroBoard } from '@/components/site/HeroBoard';
import { site, contactEmail } from '@/content/site';
import { cx, initials } from '@/lib/utils';

const TABS = ['home', 'programs', 'impact', 'team', 'partners', 'involved', 'contact'] as const;
type Tab = (typeof TABS)[number];
const TAB_LABEL: Record<Tab, string> = {
  home: 'Home', programs: 'Programs', impact: 'Impact', team: 'Team',
  partners: 'Partners', involved: 'Get Involved', contact: 'Contact',
};

export function MarketingSite({ signedIn, accountHref }: { signedIn: boolean; accountHref: string }) {
  const [tab, setTab] = useState<Tab>('home');
  const [menuOpen, setMenuOpen] = useState(false);

  // Support links like /#programs and the browser back button.
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.replace('#', '') as Tab;
      setTab(TABS.includes(h) ? h : 'home');
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  function go(t: Tab) {
    setMenuOpen(false);
    if (t === 'home') history.pushState(null, '', window.location.pathname);
    else history.pushState(null, '', `#${t}`);
    setTab(t);
    window.scrollTo({ top: 0 });
  }

  const ctaLabel = signedIn ? 'My dashboard' : 'Sign Up / Log In';

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b-2 border-purple bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <Logo href="/" />
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {TABS.map((t) => (
              <button key={t} onClick={() => go(t)} aria-current={tab === t ? 'page' : undefined}
                className={cx('rounded-full px-4 py-2 text-sm font-bold transition',
                  tab === t ? 'bg-purple text-cream' : 'text-purple hover:bg-purple/10')}>
                {TAB_LABEL[t]}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href={accountHref} className="btn-primary btn-sm hidden sm:inline-flex">{ctaLabel}</Link>
            <button className="rounded-full border-2 border-purple px-3 py-2 text-sm font-bold lg:hidden"
              aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen((o) => !o)}>
              Menu
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-nav" aria-label="Main" className="border-t-2 border-purple/10 px-4 pb-4 lg:hidden">
            <div className="grid gap-1 pt-2">
              {TABS.map((t) => (
                <button key={t} onClick={() => go(t)}
                  className={cx('rounded-2xl px-4 py-3 text-left font-bold', tab === t ? 'bg-purple text-cream' : 'text-purple')}>
                  {TAB_LABEL[t]}
                </button>
              ))}
              <Link href={accountHref} className="btn-primary mt-2">{ctaLabel}</Link>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {tab === 'home' && <Home accountHref={accountHref} onPrograms={() => go('programs')} />}
        {tab === 'programs' && <Programs accountHref={accountHref} />}
        {tab === 'impact' && <Impact />}
        {tab === 'team' && <Team />}
        {tab === 'partners' && <Partners />}
        {tab === 'involved' && <Involved accountHref={accountHref} />}
        {tab === 'contact' && <Contact />}
      </main>

      <footer className="bg-purple px-4 py-10 text-center text-sm text-cream/90">
        <p>© {new Date().getFullYear()} Informatix Girls. All Rights Reserved. Built with purpose, designed for you.</p>
        <p className="mt-3 flex justify-center gap-6">
          <Link href="/privacy" className="font-bold underline underline-offset-4">Privacy Policy</Link>
          <Link href="/admin/login" className="text-cream/60 underline-offset-4 hover:underline">Admin</Link>
        </p>
      </footer>
    </div>
  );
}

function Page({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-20">
      <h1 className="h2">{title}</h1>
      <p className="lead mb-12 mt-3 max-w-2xl">{intro}</p>
      {children}
    </section>
  );
}

function Home({ accountHref, onPrograms }: { accountHref: string; onPrograms: () => void }) {
  const h = site.hero;
  return (
    <>
      <section className="relative overflow-hidden bg-purple">
        <div aria-hidden className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-olive md:h-80 md:w-80" />
        <div aria-hidden className="absolute -bottom-20 -left-20 h-44 w-44 rounded-full bg-[#2E5E8C]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:px-8 md:py-24">
          <div>
            <span className="pill-lime text-sm">{h.badge}</span>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.05] text-cream md:text-6xl">
              {h.titleBefore}<span className="text-lime">{h.titleAccent}</span>{h.titleAfter}
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-cream/85">{h.text}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href={accountHref} className="btn-primary-lime">Sign up for a bootcamp</Link>
              <button onClick={onPrograms} className="btn-outline-light">See our programs</button>
            </div>
          </div>
          <div className="min-h-[300px]">
            {h.image ? <PhotoSlot src={h.image} alt="Informatix Girls students at an event" dark /> : <HeroBoard />}
          </div>
        </div>
      </section>

      <section className="bg-sun">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-10 md:grid-cols-4 md:px-8">
          {site.stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-3xl font-bold text-purple">{s.value}</dd>
              <dd className="mt-1 text-sm font-semibold text-purple/80">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:grid-cols-[3fr_2fr] md:px-8">
        <div>
          <h2 className="h2">{site.why.title}</h2>
          <p className="lead mt-4">{site.why.text}</p>
          <p className="mt-4 text-sm text-dusty">{site.why.note}</p>
        </div>
        <div className="h-64">
          <PhotoSlot src={site.why.image} alt="Students in a bootcamp session" />
        </div>
      </section>
    </>
  );
}

function Programs({ accountHref }: { accountHref: string }) {
  return (
    <Page title="Our Programs" intro={site.programs.intro}>
      <div className="space-y-8">
        {site.programs.items.map((p) => (
          <article key={p.title} className="card grid gap-8 md:grid-cols-[2fr_3fr]">
            <div className="h-52"><PhotoSlot src={p.image} alt={p.title} /></div>
            <div className="flex flex-col justify-center">
              <span className="pill-lime self-start">{p.tag}</span>
              <h2 className="mt-3 font-display text-2xl font-bold">{p.title}</h2>
              <p className="mt-2 text-dusty">{p.text}</p>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm font-bold">
                {p.facts.map((f) => <li key={f}>{f}</li>)}
              </ul>
              <Link href={accountHref} className="link mt-5 self-start">{p.cta}</Link>
            </div>
          </article>
        ))}
      </div>
    </Page>
  );
}

function Impact() {
  const stats = site.impact.stats.filter((s) => s.value);
  const quotes = site.impact.testimonials;
  return (
    <Page title="Our Impact" intro={site.impact.intro}>
      {stats.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-3xl bg-purple p-7 text-cream">
              <p className="font-display text-4xl font-bold text-lime">{s.value}</p>
              <p className="mt-2">{s.label}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-purple p-8 text-cream">
          <p className="font-display text-2xl font-bold text-lime">Our first results are on their way.</p>
          <p className="mt-2 text-cream/85">We&apos;ll share how many girls we&apos;ve trained and how they did in the CCC after our first cohorts compete.</p>
        </div>
      )}
      {quotes.map((q) => (
        <figure key={q.name} className="mt-10 flex flex-col gap-6 rounded-3xl border-2 border-purple bg-white p-8 md:flex-row md:items-center">
          <div className="h-28 w-28 shrink-0"><PhotoSlot src={q.image} alt={q.name} className="rounded-full" icon="“" /></div>
          <div>
            <blockquote className="text-lg font-semibold">“{q.quote}”</blockquote>
            <figcaption className="mt-2 text-sm font-bold text-dusty">— {q.name}, {q.detail}</figcaption>
          </div>
        </figure>
      ))}
    </Page>
  );
}

function Team() {
  return (
    <Page title={site.team.title} intro={site.team.intro}>
      <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {site.team.members.map((m) => {
          const [first, ...rest] = m.name.split(' ');
          return (
            <li key={m.name}>
              <div className="aspect-[4/3]">
                {m.image ? (
                  <PhotoSlot src={m.image} alt={m.name} />
                ) : (
                  <div aria-hidden className="flex h-full items-center justify-center rounded-3xl border-2 border-dashed border-pink/50 bg-pink-soft font-display text-4xl font-bold text-pink-deep">
                    {initials(first, rest.join(' '))}
                  </div>
                )}
              </div>
              <h2 className="mt-3 font-display text-lg font-semibold">{m.name}</h2>
              <p className="text-sm text-dusty">{m.role}</p>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}

function Partners() {
  const p = site.partners;
  return (
    <Page title="Our Partners" intro={p.intro}>
      {p.logos.length > 0 && (
        <div className="mb-12 flex flex-wrap items-center gap-6 border-b-2 border-dashed border-purple/15 pb-12">
          <span className="font-bold">Trusted by</span>
          {p.logos.map((l) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={l.name} src={l.image} alt={l.name} className="h-12 w-auto object-contain" />
          ))}
        </div>
      )}
      <div className="space-y-8">
        {p.featured.map((f) => (
          <article key={f.name} className="card grid gap-8 md:grid-cols-[2fr_3fr]">
            <div className="h-40"><PhotoSlot src={f.image} alt={f.name} icon="♥" /></div>
            <div className="flex flex-col justify-center">
              <span className="pill-lime self-start">{f.tag}</span>
              <h2 className="mt-3 font-display text-2xl font-bold">{f.name}</h2>
              <p className="mt-2 text-dusty">{f.text}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-12 text-dusty">
        Want to help keep every bootcamp free?{' '}
        <a href={`mailto:${contactEmail}?subject=Partnership`} className="link">Partner with us →</a>
      </p>
    </Page>
  );
}

function Involved({ accountHref }: { accountHref: string }) {
  return (
    <Page title="Get Involved" intro={site.involved.intro}>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {site.involved.cards.map((c) => (
          <article key={c.title} className="flex flex-col rounded-3xl border-2 border-purple bg-white p-6 shadow-hard-pink">
            <p className="text-sm font-bold text-pink-deep">{c.who}</p>
            <h2 className="mt-3 font-display text-xl font-semibold">{c.title}</h2>
            <p className="mt-2 flex-1 text-sm text-dusty">{c.text}</p>
            {c.href === '/login' ? (
              <Link href={accountHref} className="link mt-4 text-sm">{c.cta} →</Link>
            ) : (
              <a href={c.href} className="link mt-4 text-sm">{c.cta} →</a>
            )}
          </article>
        ))}
      </div>
    </Page>
  );
}

function Contact() {
  const c = site.contact;
  return (
    <Page title="Get in touch" intro={c.intro}>
      <div className="grid gap-12 md:grid-cols-2">
        <dl className="space-y-6">
          <div>
            <dt className="text-sm font-bold text-dusty">General inquiries</dt>
            <dd className="mt-1 text-xl font-semibold"><a href={`mailto:${contactEmail}`} className="hover:text-pink-deep">{contactEmail}</a></dd>
          </div>
          <div>
            <dt className="text-sm font-bold text-dusty">Instagram</dt>
            <dd className="mt-1 text-xl font-semibold">
              <a href={c.instagram.url} target="_blank" rel="noopener noreferrer" className="hover:text-pink-deep">{c.instagram.handle}</a>
            </dd>
          </div>
          <div>
            <dt className="text-sm font-bold text-dusty">LinkedIn</dt>
            <dd className="mt-1 text-xl font-semibold">
              {c.linkedin.url ? (
                <a href={c.linkedin.url} target="_blank" rel="noopener noreferrer" className="hover:text-pink-deep">{c.linkedin.name}</a>
              ) : (
                c.linkedin.name
              )}
            </dd>
          </div>
        </dl>
        <div className="h-64"><PhotoSlot src={c.image} alt="The Informatix Girls team" icon="✉" /></div>
      </div>
    </Page>
  );
}
