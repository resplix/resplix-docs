import { Search, Sun, Moon, Github, Box, Network, Database, Menu, X, ArrowUpRight } from 'lucide-react';
import { DocCategory } from '../types';

interface HeaderProps {
  activeCategory: DocCategory;
  onSelectCategory: (cat: DocCategory) => void;
  onOpenSearch: () => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export function Header({
  activeCategory,
  onSelectCategory,
  onOpenSearch,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  darkMode,
  setDarkMode,
}: HeaderProps) {
  const getCategoryTitle = (cat: DocCategory) => {
    switch (cat) {
      case 'overview':
        return 'Overview & Hub';
      case 'storefront':
        return 'Storefront Storage';
      case 'radixip':
        return 'RadixIP Engine';
      case 'database-connectors':
        return 'pg-stream';
      case 'deployment':
        return 'Deployment & Ops';
      default:
        return 'Documentation';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#e5e7eb] dark:border-[#1f2937] bg-white dark:bg-[#0c1017]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand & Breadcrumb */}
        <div className="flex items-center gap-4">
          <button
            id="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-1.5 rounded-md text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            id="brand-logo-btn"
            onClick={() => onSelectCategory('overview')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-8 h-8 bg-black dark:bg-white rounded flex items-center justify-center text-white dark:text-[#111827] font-bold text-lg transition-transform group-hover:scale-105 font-manrope">
              R
            </div>
            <h1 className="text-xl font-semibold tracking-tighter text-[#111827] dark:text-[#f3f4f6] font-manrope hidden sm:block">
              Resplix Dashboard
            </h1>
          </button>

          {/* Breadcrumbs */}
          <nav className="hidden md:flex items-center gap-2 ml-4 text-sm text-[#6b7280] dark:text-[#9ca3af]">
            <span
              onClick={() => onSelectCategory('overview')}
              className="hover:text-[#111827] dark:hover:text-white cursor-pointer transition-colors"
            >
              Projects
            </span>
            <span className="text-[#d1d5db] dark:text-neutral-700">/</span>
            <span className="text-[#111827] dark:text-[#f3f4f6] font-medium">
              {getCategoryTitle(activeCategory)}
            </span>
          </nav>
        </div>

        {/* Center/Right navigation items */}
        <div className="flex items-center gap-3">
          {/* Quick Category switcher */}
          <nav className="hidden xl:flex items-center gap-1 mr-2">
            <button
              onClick={() => onSelectCategory('storefront')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium tracking-tight transition-colors flex items-center gap-1.5 ${
                activeCategory === 'storefront'
                  ? 'bg-neutral-100 dark:bg-neutral-800 text-[#111827] dark:text-white font-semibold'
                  : 'text-[#4b5563] dark:text-[#9ca3af] hover:text-[#111827] dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              Storefront
            </button>
            <button
              onClick={() => onSelectCategory('radixip')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium tracking-tight transition-colors flex items-center gap-1.5 ${
                activeCategory === 'radixip'
                  ? 'bg-neutral-100 dark:bg-neutral-800 text-[#111827] dark:text-white font-semibold'
                  : 'text-[#4b5563] dark:text-[#9ca3af] hover:text-[#111827] dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              RadixIP
            </button>
            <button
              onClick={() => onSelectCategory('database-connectors')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium tracking-tight transition-colors flex items-center gap-1.5 ${
                activeCategory === 'database-connectors'
                  ? 'bg-neutral-100 dark:bg-neutral-800 text-[#111827] dark:text-white font-semibold'
                  : 'text-[#4b5563] dark:text-[#9ca3af] hover:text-[#111827] dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              pg-stream
            </button>
          </nav>

          {/* Search bar input */}
          <button
            id="global-search-btn"
            onClick={onOpenSearch}
            className="flex items-center gap-2.5 bg-[#f9fafb] dark:bg-[#161e2e] border border-[#e5e7eb] dark:border-[#1f2937] text-sm rounded-md pl-3 pr-3 py-1.5 w-44 sm:w-64 text-[#9ca3af] hover:border-gray-400 dark:hover:border-gray-600 focus:outline-none transition-all shadow-[0_1px_2px_rgba(0,0,0,0.02)] text-left"
          >
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <span className="text-xs text-[#6b7280] dark:text-[#9ca3af] truncate flex-1">
              Search repositories...
            </span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-neutral-800 border border-[#e5e7eb] dark:border-neutral-700 text-[#6b7280] dark:text-neutral-400">
              ⌘K
            </kbd>
          </button>

          {/* Dark/Light mode switcher */}
          <button
            id="theme-toggle-btn"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-md text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-neutral-600" />}
          </button>

          {/* User profile gradient avatar */}
          <div
            title="Active Session: Resplix Engineer"
            className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-400 to-rose-400 border border-white dark:border-neutral-800 shadow-xs shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
          />
        </div>
      </div>
    </header>
  );
}
