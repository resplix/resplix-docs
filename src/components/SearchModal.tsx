import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Box, Network, Database, FileText } from 'lucide-react';
import { DocPage, SearchResult } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  pages: DocPage[];
  onSelectPage: (pageId: string) => void;
}

export function SearchModal({ isOpen, onClose, pages, onSelectPage }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Fuzzy filter across titles, summaries, sections, code
  const results: SearchResult[] = query.trim()
    ? pages.flatMap((page) => {
        const hits: SearchResult[] = [];
        const q = query.toLowerCase();

        if (page.title.toLowerCase().includes(q) || page.summary.toLowerCase().includes(q)) {
          hits.push({
            pageId: page.id,
            pageTitle: page.title,
            category: page.category,
            categoryLabel: page.categoryLabel,
            snippet: page.summary,
          });
        }

        page.sections.forEach((sec) => {
          if (sec.title.toLowerCase().includes(q) || sec.content.toLowerCase().includes(q)) {
            hits.push({
              pageId: page.id,
              pageTitle: page.title,
              category: page.category,
              categoryLabel: page.categoryLabel,
              sectionId: sec.id,
              sectionTitle: sec.title,
              snippet: sec.content.slice(0, 120) + '...',
            });
          }
        });

        return hits;
      }).slice(0, 8)
    : pages.slice(0, 5).map((page) => ({
        pageId: page.id,
        pageTitle: page.title,
        category: page.category,
        categoryLabel: page.categoryLabel,
        snippet: page.summary,
      }));

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (results.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (results.length || 1)) % (results.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        onSelectPage(results[selectedIndex].pageId);
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-xs">
      <div
        className="w-full max-w-xl rounded-xl border border-[#e5e7eb] dark:border-[#1f2937] bg-white dark:bg-[#121824] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#e5e7eb] dark:border-[#1f2937]">
          <Search className="w-4 h-4 text-[#9ca3af] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search documentation, repositories, API schemas..."
            className="flex-1 bg-transparent text-sm text-[#111827] dark:text-white placeholder-[#9ca3af] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-[#9ca3af] hover:text-[#111827] dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results list */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {results.length > 0 ? (
            results.map((res, idx) => (
              <button
                key={`${res.pageId}-${idx}`}
                onClick={() => {
                  onSelectPage(res.pageId);
                  onClose();
                }}
                className={`w-full text-left p-3 rounded-lg text-xs transition-colors flex items-start gap-3 ${
                  selectedIndex === idx
                    ? 'bg-[#f3f4f6] dark:bg-[#161e2e] text-[#111827] dark:text-white font-medium'
                    : 'text-[#4b5563] dark:text-[#9ca3af] hover:bg-[#fafafa] dark:hover:bg-[#141b29]'
                }`}
              >
                <div className="p-1.5 rounded-md bg-[#f3f4f6] dark:bg-neutral-800 shrink-0 text-[#6b7280] dark:text-neutral-300 mt-0.5">
                  {res.category === 'storefront' ? (
                    <Box className="w-3.5 h-3.5" />
                  ) : res.category === 'radixip' ? (
                    <Network className="w-3.5 h-3.5" />
                  ) : res.category === 'database-connectors' ? (
                    <Database className="w-3.5 h-3.5" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold text-[#111827] dark:text-white truncate">
                      {res.pageTitle}
                    </span>
                    {res.sectionTitle && (
                      <>
                        <span className="text-[#9ca3af]">&rsaquo;</span>
                        <span className="text-[#111827] dark:text-neutral-300 font-medium truncate">
                          {res.sectionTitle}
                        </span>
                      </>
                    )}
                    <span className="ml-auto text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#f3f4f6] dark:bg-neutral-800 text-[#6b7280] dark:text-neutral-400">
                      {res.categoryLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6b7280] dark:text-[#9ca3af] line-clamp-1">
                    {res.snippet}
                  </p>
                </div>
              </button>
            ))
          ) : (
            <div className="py-8 text-center text-xs text-[#9ca3af]">
              No documentation pages found for "{query}".
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 bg-[#fafafa] dark:bg-[#0e131d] border-t border-[#e5e7eb] dark:border-[#1f2937] flex items-center justify-between text-[10px] text-[#9ca3af] font-mono">
          <div className="flex items-center gap-3">
            <span>&uarr;&darr; Navigate</span>
            <span>&crarr; Select</span>
            <span>ESC Close</span>
          </div>
          <span>Resplix Sleek Engine</span>
        </div>
      </div>
    </div>
  );
}
