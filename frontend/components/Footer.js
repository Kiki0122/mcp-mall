import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="section-divider mt-24 bg-ivory dark:bg-night-bg">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4">
        <div>
          <p className="font-display text-lg font-semibold text-ink dark:text-night-ink">
            MCP <span className="text-maroon">Mall</span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft dark:text-night-ink/60">
            Three floors of shopping, dining, and entertainment — all under one roof.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink dark:text-night-ink">Explore</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft dark:text-night-ink/60">
            <li><Link href="/tenants" className="hover:text-maroon">Tenant Directory</Link></li>
            <li><Link href="/events" className="hover:text-maroon">Events & Promotions</Link></li>
            <li><Link href="/food" className="hover:text-maroon">Food & Dining</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink dark:text-night-ink">Visit</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft dark:text-night-ink/60">
            <li>Malang City Point, Jl. Terusan Dieng No. 32, Mall No.8A, Pisang Candi, Kec. Sukun, Kota Malang, Jawa Timur 65115</li>
            <li>Open daily, 10:00 – 22:00</li>
            <li><Link href="/contact" className="hover:text-maroon">Get directions</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink dark:text-night-ink">Talk to us</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft dark:text-night-ink/60">
            <li>+62 812-3003-5761 (Cinthya)</li>
            <li>relation@malangcitypoint.id</li>
            <li><Link href="/admin/login" className="hover:text-maroon"><b>Tenant / Admin login</b></Link></li>
          </ul>
        </div>
      </div>
      <div className="section-divider px-6 py-5 text-center text-xs text-ink-soft dark:text-night-ink/50">
        © {new Date().getFullYear()} MCP Mall. All rights reserved.
      </div>
    </footer>
  );
}
