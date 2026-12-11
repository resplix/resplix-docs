import { Link } from '@tanstack/react-router';
import { ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { DocCategory, DocPage } from '../types';

interface SidebarProps {
  pages: DocPage[];
  activePageId: string;
  onSelectPage: (id: string) => void;
  activeCategory: DocCategory;
  onSelectCategory: (category: DocCategory) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
}

const groups: { category: DocCategory; title: string }[] = [
  { category: 'storefront', title: 'Storefront' },
  { category: 'radixip', title: 'RadixIP' },
  { category: 'database-connectors', title: 'Database connectors' },
  { category: 'reliability', title: 'Reliability and recovery' },
  { category: 'deployment', title: 'Deployment' },
];

export function Sidebar({ pages, activePageId, activeCategory, isMobileMenuOpen, setIsMobileMenuOpen }: SidebarProps) {
  const [filter, setFilter] = useState('');
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [isMobileMenuOpen, setIsMobileMenuOpen]);

  const navigation = (id: string) => (
    <nav aria-label="Documentation" className="p-4 space-y-4">
      <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="block text-sm font-semibold px-2">Product directory</Link>
      <label htmlFor={id} className="sr-only">Filter navigation</label>
      <input id={id} type="search" value={filter} onChange={(event) => setFilter(event.target.value)}
        placeholder="Filter navigation" className="w-full rounded-md border border-border bg-background p-2 text-sm" />
      {groups.map(({ category, title }) => {
        const entries = pages.filter((page) => page.category === category &&
          (!filter || `${page.title} ${title}`.toLowerCase().includes(filter.toLowerCase())));
        if (!entries.length) return null;
        return (
          <details key={category} open={Boolean(filter) || category === activeCategory || activeCategory === 'overview'} className="group">
            <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold p-2">
              <ChevronRight className="size-3 group-open:rotate-90" aria-hidden="true" />{title}
            </summary>
            <ul className="ml-4 border-l border-border pl-2">
              {entries.map((page) => (
                <li key={page.id}>
                  <Link to="/docs/$pageId" params={{ pageId: page.id }} onClick={() => setIsMobileMenuOpen(false)}
                    aria-current={page.id === activePageId ? 'page' : undefined}
                    className={`block rounded-md px-2 py-2 text-sm ${page.id === activePageId ? 'bg-accent font-semibold' : 'text-muted-foreground hover:bg-accent'}`}>
                    {page.title.split(':').at(-1)?.trim()}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </nav>
  );

  return (
    <>
      <aside className="hidden md:block w-60 shrink-0 border-r border-border bg-muted/45 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
        {navigation('desktop-doc-filter')}
      </aside>
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-black/55"
            onClick={() => setIsMobileMenuOpen(false)} />
          <aside className="relative w-[min(85vw,20rem)] bg-background h-full overflow-y-auto border-r border-border">
            <div className="flex items-center justify-between px-4 pt-4">
              <span className="font-semibold">Browse documentation</span>
              <button type="button" aria-label="Close navigation" onClick={() => setIsMobileMenuOpen(false)}><X className="size-5" /></button>
            </div>
            {navigation('mobile-doc-filter')}
          </aside>
        </div>
      )}
    </>
  );
}
