import { useState } from 'react';
import { DocPage } from '../types';
import { CodeBlock } from './CodeBlock';
import { StorefrontPlayground } from './InteractivePlaygrounds/StorefrontPlayground';
import { RadixIPPlayground } from './InteractivePlaygrounds/RadixIPPlayground';
import { PgStreamVisualizer } from './InteractivePlaygrounds/PgStreamVisualizer';
import { BenchmarksExplorer } from './BenchmarksExplorer';
import { Github, Clock, Shield, ArrowLeft, ArrowRight, ThumbsUp, ThumbsDown, Check, ExternalLink, Activity, Layers, Cpu, Database, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DocViewProps {
  page: DocPage;
  allPages: DocPage[];
  onSelectPage: (id: string) => void;
}

export function DocView({ page, allPages, onSelectPage }: DocViewProps) {
  const [feedbackGiven, setFeedbackGiven] = useState<'yes' | 'no' | null>(null);

  const currentIndex = allPages.findIndex((p) => p.id === page.id);
  const prevPage = currentIndex > 0 ? allPages[currentIndex - 1] : null;
  const nextPage = currentIndex < allPages.length - 1 ? allPages[currentIndex + 1] : null;

  const handleFeedback = (val: 'yes' | 'no') => {
    setFeedbackGiven(val);
    if (val === 'yes') {
      try {
        confetti({
          particleCount: 25,
          spread: 50,
          origin: { y: 0.9 },
        });
      } catch {}
    }
  };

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

      {/* Sleek 3-Card Metrics Hub on Overview */}
      {page.id === 'overview' && (
        <div className="space-y-8 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-[#121824] border border-[#e5e7eb] dark:border-[#1f2937] p-6 rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
              <p className="text-xs text-[#6b7280] dark:text-[#9ca3af] font-medium mb-1 tracking-wider uppercase">RESPLIX-DOCS</p>
              <h3 className="text-2xl font-semibold text-[#111827] dark:text-white tracking-tight font-manrope">94% Complete</h3>
              <div className="w-full bg-[#f3f4f6] dark:bg-neutral-800 h-1.5 rounded-full mt-4">
                <div className="bg-black dark:bg-white h-1.5 rounded-full w-[94%] transition-all duration-500"></div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#121824] border border-[#e5e7eb] dark:border-[#1f2937] p-6 rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
              <p className="text-xs text-[#6b7280] dark:text-[#9ca3af] font-medium mb-1 tracking-wider uppercase">RADIXIP STYLING</p>
              <h3 className="text-2xl font-semibold text-[#111827] dark:text-white tracking-tight font-manrope">Integrated</h3>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                @theme config active
              </p>
            </div>

            <div className="bg-white dark:bg-[#121824] border border-[#e5e7eb] dark:border-[#1f2937] p-6 rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
              <p className="text-xs text-[#6b7280] dark:text-[#9ca3af] font-medium mb-1 tracking-wider uppercase">STOREFRONT</p>
              <h3 className="text-2xl font-semibold text-[#111827] dark:text-white tracking-tight font-manrope">Production v1.0</h3>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium">6 Runtimes Active</p>
            </div>
          </div>

          {/* Sleek Recent Activity Card */}
          <section className="bg-white dark:bg-[#121824] border border-[#e5e7eb] dark:border-[#1f2937] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.01)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#f3f4f6] dark:border-[#1f2937] flex justify-between items-center bg-[#fafafa] dark:bg-[#161e2e]/50">
              <h2 className="font-manrope font-semibold text-[#111827] dark:text-white text-base tracking-tight">Recent Infrastructure Activity</h2>
              <a href="https://github.com/resplix" target="_blank" rel="noreferrer" className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:underline">
                View GitHub History
              </a>
            </div>
            <div className="divide-y divide-[#f3f4f6] dark:divide-[#1f2937]">
              <div className="px-6 py-3.5 flex items-center justify-between hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                <div className="flex gap-3.5 items-center">
                  <div className="w-9 h-9 bg-[#fef2f2] dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded flex items-center justify-center font-bold text-sm">
                    S
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-white">storefront</p>
                    <p className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Updated Tailwind CSS base layer configuration & S3 Presigners</p>
                  </div>
                </div>
                <span className="text-xs text-[#9ca3af] font-mono">2m ago</span>
              </div>

              <div className="px-6 py-3.5 flex items-center justify-between hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                <div className="flex gap-3.5 items-center">
                  <div className="w-9 h-9 bg-[#f0f9ff] dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded flex items-center justify-center font-bold text-sm">
                    D
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-white">resplix-docs</p>
                    <p className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Integrated Sleek Interface layout theme and docs search</p>
                  </div>
                </div>
                <span className="text-xs text-[#9ca3af] font-mono">14m ago</span>
              </div>

              <div className="px-6 py-3.5 flex items-center justify-between hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                <div className="flex gap-3.5 items-center">
                  <div className="w-9 h-9 bg-[#ecfdf5] dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded flex items-center justify-center font-bold text-sm">
                    R
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-white">radixip</p>
                    <p className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Applied OKLCH colors to system tokens & zero-alloc microbenchmarks</p>
                  </div>
                </div>
                <span className="text-xs text-[#9ca3af] font-mono">1h ago</span>
              </div>

              <div className="px-6 py-3.5 flex items-center justify-between hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                <div className="flex gap-3.5 items-center">
                  <div className="w-9 h-9 bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-gray-300 rounded flex items-center justify-center font-bold text-sm">
                    G
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-white">Global System</p>
                    <p className="text-xs text-[#6b7280] dark:text-[#9ca3af]">Verified Manrope font family tracking and high contrast theme</p>
                  </div>
                </div>
                <span className="text-xs text-[#9ca3af] font-mono">4h ago</span>
              </div>
            </div>
          </section>
        </div>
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

      {/* Feedback Widget */}
      <div className="my-12 p-6 rounded-xl border border-[#e5e7eb] dark:border-[#1f2937] bg-[#fafafa] dark:bg-[#121824] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
        <div>
          <h4 className="text-sm font-semibold text-[#111827] dark:text-white font-manrope">
            Was this documentation helpful?
          </h4>
          <p className="text-xs text-[#6b7280] dark:text-[#9ca3af] mt-0.5">
            Your feedback directly guides our engineering documentation updates.
          </p>
        </div>

        {feedbackGiven ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-md border border-emerald-200 dark:border-emerald-800">
            <Check className="w-4 h-4" />
            <span>Thank you for your feedback!</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleFeedback('yes')}
              className="px-3 py-1.5 rounded-md border border-[#e5e7eb] dark:border-[#1f2937] bg-white dark:bg-neutral-800 text-xs font-medium text-[#374151] dark:text-neutral-300 hover:text-black dark:hover:text-white hover:border-neutral-400 flex items-center gap-1.5 shadow-2xs"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>Yes</span>
            </button>
            <button
              onClick={() => handleFeedback('no')}
              className="px-3 py-1.5 rounded-md border border-[#e5e7eb] dark:border-[#1f2937] bg-white dark:bg-neutral-800 text-xs font-medium text-[#374151] dark:text-neutral-300 hover:text-black dark:hover:text-white hover:border-neutral-400 flex items-center gap-1.5 shadow-2xs"
            >
              <ThumbsDown className="w-3.5 h-3.5" />
              <span>No</span>
            </button>
          </div>
        )}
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
