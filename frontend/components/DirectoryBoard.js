// The "Directory Board" is MCP Mall's signature visual element — a stylized
// take on the illuminated floor-directory signage found at real mall entrances.
// Used in the hero to make the site instantly feel like "a mall", not a generic storefront.

const FLOORS = [
  { level: '3F', label: 'Entertainment & Cinemas', count: '6 tenants' },
  { level: '2F', label: 'Electronics & Lifestyle', count: '14 tenants' },
  { level: '1F', label: 'Fashion & Beauty', count: '22 tenants' },
  { level: 'GF', label: 'Food, Groceries & Services', count: '18 tenants' },
];

export default function DirectoryBoard() {
  return (
    <div className="relative mx-auto w-full max-w-sm rounded-xl2 border border-maroon-dark/40 bg-maroon-dark p-6 shadow-cardHover">
      <div className="mb-4 flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">Directory</span>
        <span className="h-2 w-2 rounded-full bg-gold shadow-[0_0_12px_2px_rgba(217,164,65,0.7)]" />
      </div>

      <ul className="divide-y divide-white/10">
        {FLOORS.map((f) => (
          <li key={f.level} className="flex items-center gap-4 py-3">
            <span className="font-display text-2xl font-semibold text-white">{f.level}</span>
            <span className="flex-1">
              <span className="block text-sm font-medium text-white">{f.label}</span>
              <span className="block font-mono text-xs text-white/50">{f.count}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] text-white/50">
        <span>YOU ARE HERE</span>
        <span className="text-gold">MCP MALL</span>
      </div>
    </div>
  );
}
