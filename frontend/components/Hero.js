import Link from 'next/link';
import DirectoryBoard from './DirectoryBoard';

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
      <div>
        <span className="inline-block rounded-full bg-maroon-soft px-3 py-1 font-mono text-xs uppercase tracking-widest text-maroon dark:bg-white/5 dark:text-maroon">
          Open daily · 10:00 – 22:00
        </span>

        <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] text-ink dark:text-night-ink sm:text-5xl">
          One mall. Every floor
          <br /> worth exploring.
        </h1>

        <p className="mt-5 max-w-md text-base leading-relaxed text-ink-soft dark:text-night-ink/70">
          MCP Mall brings together 60+ tenants across fashion, food, electronics,
          and entertainment — plus the events and promotions that make a trip
          here worth planning around.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/tenants"
            className="rounded-full bg-maroon px-6 py-3 text-sm font-medium text-white transition-transform duration-200 hover:scale-[1.03] hover:bg-maroon-dark"
          >
            Explore Tenants
          </Link>
          <Link
            href="/events"
            className="rounded-full border border-border px-6 py-3 text-sm font-medium text-ink transition-colors duration-200 hover:border-maroon hover:text-maroon dark:border-white/15 dark:text-night-ink"
          >
            View Events
          </Link>
        </div>

        <dl className="mt-10 flex gap-8 border-t border-border pt-6 dark:border-white/10">
          <div>
            <dt className="font-display text-2xl font-semibold text-ink dark:text-night-ink">60+</dt>
            <dd className="font-mono text-xs text-ink-soft dark:text-night-ink/50">Tenants</dd>
          </div>
          <div>
            <dt className="font-display text-2xl font-semibold text-ink dark:text-night-ink">4</dt>
            <dd className="font-mono text-xs text-ink-soft dark:text-night-ink/50">Floors</dd>
          </div>
          <div>
            <dt className="font-display text-2xl font-semibold text-ink dark:text-night-ink">1,200</dt>
            <dd className="font-mono text-xs text-ink-soft dark:text-night-ink/50">Parking bays</dd>
          </div>
        </dl>
      </div>

      <DirectoryBoard />
    </section>
  );
}
