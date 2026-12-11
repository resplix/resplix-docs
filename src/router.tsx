import React, { useState, useEffect } from 'react';
import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  useNavigate,
  useParams,
  useRouterState,
  Link,
} from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import { DOC_PAGES } from './data/docsData';
import { DocCategory, DocPage } from './types';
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

  // Determine current active page based on pathname
  const currentPath = routerState.location.pathname;
  let activePageId = 'overview';
  
  if (currentPath === '/' || currentPath === '') {
    activePageId = 'overview';
  } else {
    // Check if path matches /docs/:id or /:id
    const cleaned = currentPath.replace(/^\/docs\//, '').replace(/^\//, '');
    const matched = DOC_PAGES.find(
      (p) => p.id === cleaned || p.slug === cleaned || p.id === `docs/${cleaned}`
    );
    if (matched) {
      activePageId = matched.id;
    } else {
      // Check category shortcuts
      if (cleaned === 'storefront') activePageId = 'storefront-overview';
      else if (cleaned === 'radixip') activePageId = 'radixip-overview';
      else if (cleaned === 'database-connectors' || cleaned === 'pg-stream') activePageId = 'pgstream-overview';
      else if (cleaned === 'deployment') activePageId = 'deployment-guide';
      else if (cleaned === 'benchmarks') activePageId = 'radixip-benchmarks';
      else {
        const partial = DOC_PAGES.find((p) => p.id.includes(cleaned) || p.slug.includes(cleaned));
        if (partial) activePageId = partial.id;
      }
    }
  }

  const activePage = DOC_PAGES.find((p) => p.id === activePageId) || DOC_PAGES[0];
  const activeCategory = activePage.category;

  const handleSelectCategory = (cat: DocCategory) => {
    const firstPageInCat = DOC_PAGES.find((p) => p.category === cat);
    if (firstPageInCat) {
      navigate({ to: `/docs/${firstPageInCat.id}` });
    }
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPage = (pageId: string) => {
    navigate({ to: `/docs/${pageId}` });
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
          activePageId={activePageId}
          onSelectPage={handleSelectPage}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
        />

        {/* Center Content View via TanStack Router */}
        <main id="main-content" className="flex-1 min-w-0">
          <Outlet />
        </main>

        {/* Right Table of Contents */}
        {activePage.id !== 'overview' && <TableOfContents page={activePage} />}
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
      {process.env.NODE_ENV !== 'production' && (
        <TanStackRouterDevtools position="bottom-right" initialIsOpen={false} />
      )}
    </div>
  );
}

// Route Definitions
const rootRoute = createRootRoute({
  component: RootLayout,
});

// Index Route (Overview)
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => {
    const navigate = useNavigate();
    const overviewPage = DOC_PAGES.find((p) => p.id === 'overview') || DOC_PAGES[0];
    return (
      <DocView
        page={overviewPage}
        allPages={DOC_PAGES}
        onSelectPage={(id) => navigate({ to: `/docs/${id}` })}
      />
    );
  },
});

// Dynamic Docs Route
const docPageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/docs/$pageId',
  component: () => {
    const { pageId } = useParams({ from: '/docs/$pageId' });
    const navigate = useNavigate();
    const page = DOC_PAGES.find((p) => p.id === pageId) || DOC_PAGES[0];

    return (
      <DocView
        page={page}
        allPages={DOC_PAGES}
        onSelectPage={(id) => navigate({ to: `/docs/${id}` })}
      />
    );
  },
});

// Category Route: Storefront
const storefrontRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/storefront',
  component: () => {
    const navigate = useNavigate();
    const page = DOC_PAGES.find((p) => p.id === 'storefront-overview') || DOC_PAGES[0];
    return (
      <DocView
        page={page}
        allPages={DOC_PAGES}
        onSelectPage={(id) => navigate({ to: `/docs/${id}` })}
      />
    );
  },
});

// Category Route: RadixIP
const radixipRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/radixip',
  component: () => {
    const navigate = useNavigate();
    const page = DOC_PAGES.find((p) => p.id === 'radixip-overview') || DOC_PAGES[0];
    return (
      <DocView
        page={page}
        allPages={DOC_PAGES}
        onSelectPage={(id) => navigate({ to: `/docs/${id}` })}
      />
    );
  },
});

// Category Route: pg-stream / database connectors
const pgstreamRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/pg-stream',
  component: () => {
    const navigate = useNavigate();
    const page = DOC_PAGES.find((p) => p.id === 'pgstream-overview') || DOC_PAGES[0];
    return (
      <DocView
        page={page}
        allPages={DOC_PAGES}
        onSelectPage={(id) => navigate({ to: `/docs/${id}` })}
      />
    );
  },
});

// Benchmarks Route
const benchmarksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/benchmarks',
  component: () => {
    const navigate = useNavigate();
    const page = DOC_PAGES.find((p) => p.id === 'radixip-benchmarks') || DOC_PAGES[0];
    return (
      <DocView
        page={page}
        allPages={DOC_PAGES}
        onSelectPage={(id) => navigate({ to: `/docs/${id}` })}
      />
    );
  },
});

// Create and Export Route Tree & Router
const routeTree = rootRoute.addChildren([
  indexRoute,
  docPageRoute,
  storefrontRoute,
  radixipRoute,
  pgstreamRoute,
  benchmarksRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

// Register router type for strict type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
