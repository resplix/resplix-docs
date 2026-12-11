import { ArrowUpRight } from 'lucide-react';
import { DocPage } from '../types';
import { CodeBlock } from './CodeBlock';
import { StorefrontPlayground } from './InteractivePlaygrounds/StorefrontPlayground';
import { RadixIPPlayground } from './InteractivePlaygrounds/RadixIPPlayground';
import { PgStreamVisualizer } from './InteractivePlaygrounds/PgStreamVisualizer';
import { BenchmarksExplorer } from './BenchmarksExplorer';
import { Github, Clock, ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';

interface DocViewProps {
  page: DocPage;
  allPages: DocPage[];
  onSelectPage: (id: string) => void;
}

export function DocView({ page, allPages, onSelectPage }: DocViewProps) {
  const categoryPages = allPages.filter((entry) => entry.category === page.category);
  const currentIndex = categoryPages.findIndex((entry) => entry.id === page.id);
  const prevPage = categoryPages[currentIndex - 1];
  const nextPage = categoryPages[currentIndex + 1];

  if (page.id === 'overview') {
    const groups = [
      { title: 'Build and protect', ids: ['storefront-overview', 'radixip-overview'] },
      { title: 'Database connectors', ids: ['pgstream-overview', 'mongo-stream', 'mysql-stream', 'cassandra-stream'] },
      { title: 'Reliability and recovery', ids: ['sentinel-io', 'wal', 'backup-recovery', 'fault-harness'] },
    ];
    return (
      <div className="max-w-5xl mx-auto px-5 sm:px-10 py-12 lg:py-16">
        <div className="border-b border-border pb-9 mb-9">
          <h1 className="text-4xl sm:text-5xl mb-4">{page.title}</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">{page.summary}</p>
        </div>
        {groups.map((group) => (
          <section key={group.title} className="mb-10">
            <h2 className="text-xl mb-4">{group.title}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.ids.map((id) => {
                const product = allPages.find((entry) => entry.id === id);
                return product && (
                  <a key={id} href={`/docs/${id}`}
                    className="group block rounded-lg border border-border bg-card p-5 hover:border-current focus-visible:outline-2 focus-visible:outline-offset-2">
                    <div className="flex justify-between gap-3">
                      <h3 className="text-lg">{product.title}</h3>
                      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{product.summary}</p>
                  </a>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-4xl py-8 px-4 sm:px-8 mx-auto">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-[#6b7280] dark:text-[#9ca3af] mb-4 font-mono">
        <span>Docs</span>
        <span>/</span>
        <span className="text-[#111827] dark:text-[#f3f4f6] font-medium">{page.categoryLabel}</span>
        <span>/</span>
        <span className="text-[#111827] dark:text-neutral-300 font-semibold">{page.slug.split('/').pop()}</span>
      </div>

      {/* Main Title & Badges */}
      <div className="border-b border-[#e5e7eb] dark:border-[#1f2937] pb-6 mb-8">
        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          {page.badge && (
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-[#111827] dark:text-neutral-200 border border-[#e5e7eb] dark:border-[#1f2937]">
              {page.badge}
            </span>
          )}
          {page.license && (
            <span className="text-[11px] font-mono text-[#6b7280] dark:text-[#9ca3af] px-2 py-0.5 rounded bg-[#f3f4f6] dark:bg-[#161e2e]">
              {page.license}
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-[#6b7280] dark:text-[#9ca3af]">
            <Clock className="w-3.5 h-3.5" />
            {page.readTime}
          </span>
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-black dark:bg-white text-white dark:text-black text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors shadow-xs"
            >
              <Github className="w-3.5 h-3.5" />
              <span>View Repository on GitHub</span>
              <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
            </a>
          </div>
        )}
      </div>

      {page.sections.length > 1 && (
        <details className="xl:hidden mb-8 rounded-md border border-border p-4">
          <summary className="cursor-pointer text-sm font-semibold">On this page</summary>
          <ul className="mt-3 space-y-2 text-sm">
            {page.sections.map((section) => (
              <li key={section.id}><a className="hover:underline" href={`#${section.id}`}>{section.title}</a></li>
            ))}
          </ul>
        </details>
      )}

      {/* Embed Interactive Playgrounds conditionally based on page */}
      {page.id.startsWith('storefront') && <StorefrontPlayground />}
      {page.id.startsWith('radixip') && page.id !== 'radixip-benchmarks' && <RadixIPPlayground />}
      {page.id === 'radixip-benchmarks' && <BenchmarksExplorer />}
      {page.id === 'pgstream-overview' && <PgStreamVisualizer />}

      {/* Sections rendering */}
      <div className="space-y-12">
        {page.sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-20">
            <h2 className="text-xl sm:text-2xl font-manrope font-semibold tracking-tight text-[#111827] dark:text-[#f3f4f6] mb-4 pb-2 border-b border-[#f3f4f6] dark:border-[#1f2937]">
              {section.title}
            </h2>

            <div className="text-sm leading-relaxed text-[#374151] dark:text-[#9ca3af] whitespace-pre-line font-sans space-y-4">
              {section.content}
            </div>

            {section.codeSnippets && section.codeSnippets.length > 0 && (
              <CodeBlock snippets={section.codeSnippets} />
            )}

            {/* Subsections */}
            {section.subsections && section.subsections.length > 0 && (
              <div className="mt-6 space-y-6 pl-2 sm:pl-4 border-l-2 border-[#e5e7eb] dark:border-[#1f2937]">
                {section.subsections.map((sub) => (
                  <div key={sub.id} id={sub.id} className="scroll-mt-20">
                    <h3 className="text-base font-manrope font-semibold text-[#111827] dark:text-[#f3f4f6] mb-2">
                      {sub.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#374151] dark:text-[#9ca3af] font-sans">
                      {sub.content}
                    </p>
                    {sub.codeSnippets && <CodeBlock snippets={sub.codeSnippets} />}
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Bottom Pagination */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-8 border-t border-[#e5e7eb] dark:border-[#1f2937]">
        {prevPage ? (
          <button
            onClick={() => onSelectPage(prevPage.id)}
            className="p-4 rounded-xl border border-[#e5e7eb] dark:border-[#1f2937] bg-white dark:bg-[#121824] hover:border-neutral-400 dark:hover:border-neutral-600 text-left transition-all group shadow-[0_1px_2px_rgba(0,0,0,0.01)]"
          >
            <span className="flex items-center gap-1 text-[11px] font-mono text-[#9ca3af] mb-1 group-hover:text-black dark:group-hover:text-white">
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
            className="p-4 rounded-xl border border-[#e5e7eb] dark:border-[#1f2937] bg-white dark:bg-[#121824] hover:border-neutral-400 dark:hover:border-neutral-600 text-right transition-all group shadow-[0_1px_2px_rgba(0,0,0,0.01)]"
          >
            <span className="flex items-center justify-end gap-1 text-[11px] font-mono text-[#9ca3af] mb-1 group-hover:text-black dark:group-hover:text-white">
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
