import { NAV_ITEMS, NavSectionId } from '../../data/luxuryStudioData';

interface FooterProps {
  onNavigate: (id: NavSectionId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#070709] border-t border-white/[0.08] py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="font-display text-xl font-semibold tracking-[0.18em] text-[#F6E2B3]"
          >
            AURELION
          </a>
          <p className="mt-1.5 text-xs text-stone-500">
            Zurich · Tokyo · New York — © 2026 Aurelion Atelier AG
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs text-stone-400">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
              className="hover:text-[#F6E2B3] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
