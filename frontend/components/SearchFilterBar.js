export default function SearchFilterBar({ search, onSearchChange, categories, activeCategory, onCategoryChange }) {
  return (
    <div className="mb-8 space-y-4">
      <div className="relative max-w-md">
        <svg
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft"
          width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          id="tenant-search"
          name="search"
          type="text"
          aria-label="Search tenants by name"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tenants by name..."
          className="w-full rounded-full border border-border bg-surface py-3 pl-11 pr-4 text-sm text-ink
                     placeholder:text-ink-soft/60 focus:border-maroon dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onCategoryChange('')}
          className={`rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200
            ${activeCategory === '' ? 'bg-maroon text-white' : 'border border-border text-ink-soft hover:border-maroon hover:text-maroon dark:border-white/10 dark:text-night-ink/70'}`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            type="button"
            key={cat.slug}
            onClick={() => onCategoryChange(cat.slug)}
            className={`rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200
              ${activeCategory === cat.slug ? 'bg-maroon text-white' : 'border border-border text-ink-soft hover:border-maroon hover:text-maroon dark:border-white/10 dark:text-night-ink/70'}`}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </div>
  );
}
