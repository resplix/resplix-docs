import { Box, Network, Database, Server, Rocket, ChevronRight, Activity, Terminal } from 'lucide-react';
import { DocCategory, DocPage } from '../types';

interface SidebarProps {
  pages: DocPage[];
  activePageId: string;
  onSelectPage: (id: string) => void;
  activeCategory: DocCategory;
  onSelectCategory: (cat: DocCategory) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
}

export function Sidebar({
  pages,
  activePageId,
  onSelectPage,
  activeCategory,
  onSelectCategory,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}: SidebarProps) {
  const groups: {
    category: DocCategory;
    title: string;
    icon: any;
    badge?: string;
    items: DocPage[];
  }[] = [
    {
      category: 'overview',
      title: 'Active Repositories',
      icon: Rocket,
      badge: 'Core Hub',
      items: pages.filter((p) => p.category === 'overview'),
    },
    {
      category: 'storefront',
      title: 'Storefront Storage',
      icon: Box,
      badge: '6 Runtimes',
      items: pages.filter((p) => p.category === 'storefront'),
    },
    {
      category: 'radixip',
      title: 'RadixIP Engine',
      icon: Network,
      badge: 'Zero Alloc',
      items: pages.filter((p) => p.category === 'radixip'),
    },
    {
      category: 'database-connectors',
      title: 'pg-stream & Connectors',
      icon: Database,
      badge: 'Petabyte Scale',
      items: pages.filter((p) => p.category === 'database-connectors'),
    },
    {
      category: 'deployment',
      title: 'Deployment & Ops',
      icon: Server,
      items: pages.filter((p) => p.category === 'deployment'),
    },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-4 gap-6 bg-[#fafafa] dark:bg-[#0e131d]">
      <div className="space-y-6">
        {/* Navigation Sections */}
        {groups.map((group) => (
          <section key={group.category} className="space-y-1">
            <div className="flex items-center justify-between px-2 mb-2">
              <h3 className="text-[11px] uppercase tracking-widest text-[#9ca3af] dark:text-[#6b7280] font-semibold">
                {group.title}
              </h3>
              {group.badge && (
                <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded bg-neutral-200/70 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                  {group.badge}
                </span>
              )}
            </div>

            <ul className="space-y-1">
              {group.items.map((page) => {
                const isActive = page.id === activePageId;
                const isOnline = !page.title.includes('Draft') && !page.title.includes('TODO');
                return (
                  <li key={page.id}>
                    <button
                      id={`sidebar-item-${page.id}`}
                      onClick={() => {
                        onSelectPage(page.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-all ${
                        isActive
                          ? 'bg-white dark:bg-[#161e2e] shadow-sm border border-[#e5e7eb] dark:border-[#1f2937] text-[#111827] dark:text-white font-medium'
                          : 'hover:bg-[#f3f4f6] dark:hover:bg-[#141b29] text-[#4b5563] dark:text-[#9ca3af] hover:text-[#111827] dark:hover:text-white'
                      }`}
                    >
                      {/* Status Dot */}
                      <svg
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive
                            ? 'text-emerald-500'
                            : isOnline
                            ? 'text-gray-300 dark:text-neutral-700'
                            : 'text-rose-400'
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <circle cx="10" cy="10" r="6" />
                      </svg>
                      <span className="truncate flex-1">
                        {page.title.split(':')[1] || page.title}
                      </span>
                      {isActive && <ChevronRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {/* Sleek TanStack Start / Engine Banner */}
      <div className="mt-auto p-4 bg-black dark:bg-[#111622] border border-neutral-800 dark:border-neutral-800 rounded-lg text-white shadow-sm">
        <div className="flex items-center gap-1.5 mb-1">
          <Terminal className="w-3.5 h-3.5 text-neutral-400" />
          <p className="text-xs font-medium text-neutral-400 font-mono">TanStack & OKLCH</p>
        </div>
        <h4 className="text-sm font-bold tracking-tight font-manrope">Resplix Suite Engine</h4>
        <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
          Zero-allocation C ABI & polyglot object stream bindings.
        </p>
        <button
          onClick={() => onSelectPage('overview')}
          className="mt-3 w-full bg-white dark:bg-neutral-100 text-black text-xs font-bold py-2 rounded shadow-xs hover:bg-gray-100 dark:hover:bg-white transition-colors"
        >
          View Dashboard Hub
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 border-r border-[#e5e7eb] dark:border-[#1f2937] sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto bg-[#fafafa] dark:bg-[#0e131d]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-xs bg-[#fafafa] dark:bg-[#0e131d] h-full shadow-xl overflow-y-auto z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
