import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import confetti from 'canvas-confetti';
import { CodeSnippet } from '../types';

interface CodeBlockProps {
  snippets: CodeSnippet[];
}

export function CodeBlock({ snippets }: CodeBlockProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!snippets || snippets.length === 0) return null;

  const currentSnippet = snippets[activeTab] || snippets[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentSnippet.code);
      setCopied(true);
      
      // subtle confetti burst
      try {
        confetti({
          particleCount: 20,
          spread: 40,
          origin: { y: 0.8 },
          colors: ['#3b82f6', '#10b981', '#6366f1']
        });
      } catch {
        // ignore if not supported
      }

      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="my-5 rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-[#0f141c] text-neutral-200 shadow-sm">
      {/* Header bar */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#171d27] border-b border-neutral-800 text-xs font-mono">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {snippets.length > 1 ? (
            snippets.map((snip, index) => (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`px-2.5 py-1 rounded transition-all text-xs font-medium ${
                  activeTab === index
                    ? 'bg-[#273142] text-white font-semibold shadow-xs'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-[#1f2633]'
                }`}
              >
                {snip.label || snip.language.toUpperCase()}
              </button>
            ))
          ) : (
            <span className="flex items-center gap-1.5 text-neutral-400 font-medium">
              <Terminal className="w-3.5 h-3.5 text-blue-400" />
              {currentSnippet.label || currentSnippet.language.toUpperCase()}
            </span>
          )}
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 rounded text-neutral-400 hover:text-white hover:bg-[#252e3d] transition-colors text-xs"
          title="Copy to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-sans text-xs">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span className="font-sans text-xs">Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Area */}
      <div className="p-4 overflow-x-auto font-mono text-[13px] leading-relaxed text-[#e6edf3]">
        <pre className="m-0 p-0 font-mono">
          <code className={`language-${currentSnippet.language}`}>
            {currentSnippet.highlightedCode ?? currentSnippet.code}
          </code>
        </pre>
      </div>
    </div>
  );
}
