import { Github, Twitter, MessageSquare, ArrowUpRight, ShieldCheck, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[#e5e7eb] dark:border-[#1f2937] bg-white dark:bg-[#0c1017] py-12 px-4 sm:px-6 lg:px-8 mt-16">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-bold text-xs font-manrope">
              R
            </div>
            <span className="font-manrope font-semibold text-[#111827] dark:text-white tracking-tight text-sm">
              Resplix Documentation Hub
            </span>
            <span className="text-xs text-[#9ca3af] font-mono">docs.resplix.com</span>
          </div>
          <p className="text-xs text-[#6b7280] dark:text-[#9ca3af] max-w-md">
            Zero-allocation IP lookups, polyglot cloud storage abstractions, and petabyte-scale database backup streams.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#6b7280] dark:text-[#9ca3af]">
          <a
            href="https://resplix.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#111827] dark:hover:text-white flex items-center gap-1 transition-colors"
          >
            <span>Resplix.com</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
          <a
            href="https://github.com/resplix"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#111827] dark:hover:text-white flex items-center gap-1 transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>
          <a
            href="https://twitter.com/resplix"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#111827] dark:hover:text-white flex items-center gap-1 transition-colors"
          >
            <Twitter className="w-3.5 h-3.5" />
            <span>Twitter</span>
          </a>
          <a
            href="https://status.resplix.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#111827] dark:hover:text-white flex items-center gap-1 transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span>Systems Normal</span>
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-[#f3f4f6] dark:border-[#1f2937]/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#9ca3af] font-mono gap-2">
        <p>© {new Date().getFullYear()} Resplix Inc. Open source software released under Apache-2.0 and MIT.</p>
        <p className="flex items-center gap-1">
          Sleek Interface Architecture with OKLCH tokens
        </p>
      </div>
    </footer>
  );
}
