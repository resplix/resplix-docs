import React, { useState, useEffect } from 'react';
import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import { DOC_PAGES, getPageById, getPageByPath } from './content';
import { DocCategory } from './types';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DocView } from './components/DocView';
import { TableOfContents } from './components/TableOfContents';
import { SearchModal } from './components/SearchModal';
import { Footer } from './components/Footer';

// Root Layout Component
function RootLayout() {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Dark mode state: default to dark or system
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('resplix_docs_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Apply dark mode class to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('resplix_docs_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('resplix_docs_theme', 'light');
    }
  }, [darkMode]);

  // Global keyboard shortcut for ⌘K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const { pathname, hash } = routerState.location;
  const activePage = getPageByPath(pathname);
  const activeCategory = activePage?.category ?? 'overview';

  useEffect(() => {
    document.title = activePage?.title ?? 'Page unavailable | Resplix';
    if (!hash) return;
    const frame = requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [activePage, hash]);

  const handleSelectPage = (id: string, heading?: string) => {
    const page = getPageById(id);
    if (page) navigate({ to: '/$', params: { _splat: page.path.slice(1) }, hash: heading });
    setIsMobileMenuOpen(false);
  };

  const handleSelectCategory = (category: DocCategory) => {
    const page = DOC_PAGES.find((entry) => entry.category === category);
    if (page) handleSelectPage(page.id);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-neutral-800 selection:text-white dark:selection:bg-neutral-200 dark:selection:text-neutral-900">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:p-3 focus:bg-background">
        Skip to content
      </a>
      <Header
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        onOpenSearch={() => setIsSearchOpen(true)}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Documentation Shell with TanStack Router Outlet */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {/* Left Sidebar */}
        <Sidebar
          pages={DOC_PAGES}
          activePageId={activePage?.id ?? ''}
          activeCategory={activeCategory}
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
        />

        {/* Center Content View via TanStack Router */}
        <main id="main-content" className="flex-1 min-w-0">
          <Outlet />
        </main>

        {/* Right Table of Contents */}
        {activePage && activePage.id !== 'overview' && activePage.headings.length > 0 && <TableOfContents page={activePage} />}
      </div>

      {/* Global Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        pages={DOC_PAGES}
        onSelectPage={handleSelectPage}
      />

      {/* Footer */}
      <Footer />

      {/* TanStack Router Devtools (toggleable in dev) */}
      {import.meta.env.DEV && (
        <TanStackRouterDevtools position="bottom-right" initialIsOpen={false} />
      )}
    </div>
  );
}

// Route Definitions
const rootRoute = createRootRoute({
  component: RootLayout,
});

function PageRoute() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const page = getPageByPath(pathname);
  if (!page) {
    return <div className="p-8"><h1>Page unavailable</h1><p><a href="/">Browse the documentation</a></p></div>;
  }
  return (
    <DocView page={page} allPages={DOC_PAGES} onSelectPage={(id) => {
      const next = getPageById(id);
      if (next) navigate({ to: '/$', params: { _splat: next.path.slice(1) } });
    }} />
  );
}

const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: PageRoute });
const contentRoute = createRoute({ getParentRoute: () => rootRoute, path: '$', component: PageRoute });

export const router = createRouter({
  routeTree: rootRoute.addChildren([indexRoute, contentRoute]),
  defaultPreload: 'intent',
  scrollRestoration: true,
});

// Register router type for strict type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
