import { Link } from '@tanstack/react-router';
import { Github, Menu, Moon, Search, Sun, X } from 'lucide-react';
import type { DocCategory } from '../types';

interface HeaderProps {
  activeCategory: DocCategory;
  onSelectCategory: (category: DocCategory) => void;
  onOpenSearch: () => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

const products: { category: DocCategory; label: string }[] = [
  { category: 'storefront', label: 'Storage' },
  { category: 'radixip', label: 'Networking' },
  { category: 'database-connectors', label: 'Databases' },
  { category: 'reliability', label: 'Reliability' },
];

export function Header({
  activeCategory, onSelectCategory, onOpenSearch, isMobileMenuOpen, setIsMobileMenuOpen, darkMode, setDarkMode,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 lg:gap-8">
          <button id="mobile-menu-toggle" type="button" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen} aria-label="Toggle navigation" className="md:hidden rounded-md p-1.5 hover:bg-accent">
            {isMobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <Link to="/" aria-label="Resplix documentation home" className="flex items-center gap-2.5">
            <span aria-hidden="true" className="size-8 rounded-md bg-primary text-primary-foreground grid place-items-center font-semibold">R</span>
            <span className="hidden sm:inline text-lg font-semibold tracking-tight">Resplix Docs</span>
          </Link>
          <nav aria-label="Products" className="hidden lg:flex items-center gap-4 whitespace-nowrap">
            {products.map(({ category, label }) => (
              <button key={category} type="button" onClick={() => onSelectCategory(category)}
                aria-current={category === activeCategory ? 'true' : undefined}
                className={`rounded-sm text-sm focus-visible:outline-2 focus-visible:outline-offset-4 ${category === activeCategory ? 'font-semibold' : 'text-muted-foreground hover:text-foreground'}`}>
                {label}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <button id="global-search-btn" type="button" onClick={onOpenSearch}
            className="flex items-center gap-2 rounded-md border border-border bg-muted/45 px-2.5 py-1.5 text-sm text-muted-foreground w-36 sm:w-56 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2">
            <Search className="size-4 shrink-0" aria-hidden="true" />
            <span className="flex-1 text-left">Search docs</span>
            <kbd className="hidden sm:inline rounded border border-border bg-background px-1 text-xs">⌘/Ctrl K</kbd>
          </button>
          <button id="theme-toggle-btn" type="button" onClick={() => setDarkMode(!darkMode)}
            className="rounded-md p-2 hover:bg-accent" aria-label="Toggle theme">
            {darkMode ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <a href="https://github.com/resplix" aria-label="Resplix on GitHub" className="hidden sm:inline-flex rounded-md p-2 hover:bg-accent">
            <Github className="size-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
