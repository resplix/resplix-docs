import { useState, useEffect } from 'react';
import { DocPage } from '../types';
import { Github, MessageSquare, Share2, Check, ArrowUpRight } from 'lucide-react';

interface TableOfContentsProps {
  page: DocPage;
}

export function TableOfContents({ page }: TableOfContentsProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const headings = page.sections.map((s) => document.getElementById(s.id));
      const scrollPosition = window.scrollY + 100;

      for (let i = headings.length - 1; i >= 0; i--) {
        const el = headings[i];
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSectionId(page.sections[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [page]);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const topOffset = 80;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - topOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  const handleCopyPageLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="hidden xl:block w-64 shrink-0 py-8 px-4 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
      <div className="space-y-6">
        <div>
          <h4 className="text-[11px] font-semibold font-manrope uppercase tracking-widest text-[#9ca3af] dark:text-[#6b7280] mb-3">
            On this page
          </h4>
          <nav className="space-y-1.5 text-xs">
            {page.sections.map((section) => (
              <div key={section.id} className="space-y-1">
                <button
                  onClick={() => scrollToHeading(section.id)}
                  className={`block w-full text-left truncate transition-colors ${
                    activeSectionId === section.id
                      ? 'text-[#111827] dark:text-white font-semibold'
                      : 'text-[#6b7280] hover:text-[#111827] dark:text-[#9ca3af] dark:hover:text-white'
                  }`}
                >
                  {section.title}
                </button>
                {section.subsections?.map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => scrollToHeading(sub.id)}
                    className="block w-full text-left pl-3 truncate text-[11px] text-[#9ca3af] hover:text-[#111827] dark:hover:text-white transition-colors"
                  >
                    {sub.title}
                  </button>
                ))}
              </div>
            ))}
          </nav>
        </div>

        {/* Quick Links / Community Actions */}
        <div className="pt-6 border-t border-[#e5e7eb] dark:border-[#1f2937] space-y-2.5 text-xs">
          <a
            href={page.githubRepo || 'https://github.com/resplix'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-[#4b5563] dark:text-[#9ca3af] hover:text-[#111827] dark:hover:text-white transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            <span>Edit this page on GitHub</span>
            <ArrowUpRight className="w-3 h-3 ml-auto text-neutral-400" />
          </a>

          <a
            href="https://github.com/resplix/discussions"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-[#4b5563] dark:text-[#9ca3af] hover:text-[#111827] dark:hover:text-white transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Community Discussions</span>
            <ArrowUpRight className="w-3 h-3 ml-auto text-neutral-400" />
          </a>

          <button
            onClick={handleCopyPageLink}
            className="flex items-center gap-2 text-[#4b5563] dark:text-[#9ca3af] hover:text-[#111827] dark:hover:text-white transition-colors w-full text-left"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Link copied!' : 'Share documentation'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
