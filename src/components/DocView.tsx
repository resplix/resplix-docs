import type { DocPage } from '../types';
import { mdxComponents } from './MdxContent';
import { Github, Clock, ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from '@tanstack/react-router';

interface DocViewProps {
  page: DocPage;
  allPages: DocPage[];
  onSelectPage: (id: string) => void;
}

export function DocView({ page, allPages, onSelectPage }: DocViewProps) {
  const categoryPages = allPages.filter((entry) => entry.category === page.category);
  const currentIndex = categoryPages.findIndex((entry) => entry.id === page.id);
  const categoryPage = categoryPages[0];
  const prevPage = categoryPages[currentIndex - 1];
  const nextPage = categoryPages[currentIndex + 1];
  const isExperimental = page.category === 'database-connectors' || page.id === 'wal';

  return (
    <div className="max-w-4xl py-8 px-4 sm:px-8 mx-auto">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex flex-wrap items-center gap-2 text-xs font-mono text-muted-foreground">
          <li>
            <Link to="/" className="transition-colors hover:text-primary">Docs</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            {categoryPage ? (
              <Link
                to="/$"
                params={{ _splat: categoryPage.path.slice(1) }}
                className="font-medium transition-colors hover:text-primary"
              >
                {page.categoryLabel}
              </Link>
            ) : (
              <span className="font-medium text-foreground">{page.categoryLabel}</span>
            )}
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-foreground">
            {page.slug.split('/').pop()}
          </li>
        </ol>
      </nav>

      {/* Main Title & Badges */}
      <div className="border-b border-[#e5e7eb] dark:border-[#1f2937] pb-6 mb-8">
        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          {page.badge && (
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-[#111827] dark:text-neutral-200 border border-[#e5e7eb] dark:border-[#1f2937]">
              {page.badge}
            </span>
          )}
          {isExperimental && (
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
              Experimental · Development
            </span>
          )}
          {page.license && (
            <span className="text-[11px] font-mono text-[#6b7280] dark:text-[#9ca3af] px-2 py-0.5 rounded bg-[#f3f4f6] dark:bg-[#161e2e]">
              {page.license}
            </span>
          )}
          {page.readTime && <span className="flex items-center gap-1 text-xs text-[#6b7280] dark:text-[#9ca3af]">
            <Clock className="w-3.5 h-3.5" />
            {page.readTime}
          </span>}
        </div>

        <h1 className="text-3xl sm:text-4xl font-manrope font-semibold tracking-tighter text-[#111827] dark:text-[#f3f4f6] mb-3">
          {page.title}
        </h1>

        <p className="text-base text-[#4b5563] dark:text-[#9ca3af] leading-relaxed font-sans">
          {page.summary}
        </p>

        {page.githubRepo && (
          <div className="mt-4 flex items-center gap-3">
            <a
              href={page.githubRepo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:bg-blue-700 transition-colors shadow-xs"
            >
              <Github className="w-3.5 h-3.5" />
              <span>View Repository on GitHub</span>
              <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
            </a>
          </div>
        )}
      </div>

      {isExperimental && (
        <aside className="mb-7 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-3 text-sm text-amber-950 dark:text-amber-100">
          <strong>Development status.</strong> This project is experimental and under active development. APIs and operational behavior may change between releases. Rehearse against disposable data, validate restore and recovery procedures, and review the project repository before relying on it for production workloads.
        </aside>
      )}

      {page.headings.length > 1 && (
        <details className="xl:hidden mb-8 rounded-md border border-border p-4">
          <summary className="cursor-pointer text-sm font-semibold">On this page</summary>
          <ul className="mt-3 space-y-2 text-sm">
            {page.headings.map((heading) => (
              <li key={heading.id} className={heading.depth > 2 ? 'pl-3' : undefined}>
                <a className="hover:underline" href={`#${heading.id}`}>{heading.title}</a>
              </li>
            ))}
          </ul>
        </details>
      )}

      <article className={`docs-content mb-10 ${page.id === 'overview' ? 'docs-home' : ''}`}>
        <page.Body components={mdxComponents} />
      </article>

      {/* Bottom Pagination */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-8 border-t border-[#e5e7eb] dark:border-[#1f2937]">
        {prevPage ? (
          <button
            onClick={() => onSelectPage(prevPage.id)}
            className="p-4 rounded-xl border border-[#e5e7eb] bg-white hover:border-primary text-left transition-all group shadow-[0_1px_2px_rgba(0,0,0,0.01)]"
          >
            <span className="flex items-center gap-1 text-[11px] font-mono text-[#9ca3af] mb-1 group-hover:text-primary">
              <ArrowLeft className="w-3 h-3" />
              Previous
            </span>
            <span className="text-sm font-semibold text-[#111827] dark:text-white block truncate">
              {prevPage.title}
            </span>
          </button>
        ) : <div />}

        {nextPage ? (
          <button
            onClick={() => onSelectPage(nextPage.id)}
            className="p-4 rounded-xl border border-[#e5e7eb] bg-white hover:border-primary text-right transition-all group shadow-[0_1px_2px_rgba(0,0,0,0.01)]"
          >
            <span className="flex items-center justify-end gap-1 text-[11px] font-mono text-[#9ca3af] mb-1 group-hover:text-primary">
              Next
              <ArrowRight className="w-3 h-3" />
            </span>
            <span className="text-sm font-semibold text-[#111827] dark:text-white block truncate">
              {nextPage.title}
            </span>
          </button>
        ) : <div />}
      </div>
    </div>
  );
}
