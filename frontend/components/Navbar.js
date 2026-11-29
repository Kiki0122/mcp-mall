import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/router';
import ThemeToggle from './ThemeToggle';
import Image from 'next/image';

const LINKS = [
  { href: '/tenants', label: 'Tenants' },
  { href: '/events', label: 'Events & Promotions' },
  { href: '/food', label: 'Food & Dining' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-border dark:border-white/10 bg-ivory/90 dark:bg-night-bg/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center rounded-lg transition-colors dark:bg-white/95 dark:px-2.5 dark:py-1">
          <Image
            src="/logo.png"
            alt="MCP Mall Logo"
            width={160}
            height={50}
            priority
            style={{ width: 'auto', height: '40px' }}
            className="object-contain"
          />
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 md:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`text-sm font-medium transition-colors duration-200 hover:text-maroon
                  ${router.pathname.startsWith(link.href) ? 'text-maroon' : 'text-ink-soft dark:text-night-ink/70'}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Link
            href="/tenants"
            className="rounded-full bg-maroon px-5 py-2 text-sm font-medium text-white transition-transform duration-200 hover:scale-[1.03] hover:bg-maroon-dark"
          >
            Explore Tenants
          </Link>
        </div>

        {/* Mobile toggle */}
        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <ul className="flex flex-col gap-1 border-t border-border px-6 pb-4 dark:border-white/10 md:hidden">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-2 py-3 text-sm font-medium text-ink-soft hover:bg-maroon-soft hover:text-maroon dark:text-night-ink/70"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
