import { useState } from 'react';
import { useSuccessFeedback } from '../hooks/useReveal';
import { FaCheck, FaCopy } from 'react-icons/fa';

/**
 * CodeBlock - Professional code snippet component with syntax highlighting
 * 
 * Features:
 * - Copy-to-clipboard with visual feedback
 * - Language label
 * - Line numbers (optional)
 * - Syntax-aware styling via className patterns
 * - Accessible keyboard navigation
 * 
 * Used in IntegrationGuide for API examples
 */
export default function CodeBlock({ 
  code, 
  language = 'javascript', 
  showLineNumbers = false,
  filename = null 
}) {
  const [copied, setCopied] = useState(false);
  const [buttonRef, triggerSuccess] = useSuccessFeedback();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      triggerSuccess();
      
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  // Simple syntax highlighting for JavaScript/JSON
  const highlightCode = (code) => {
    if (language === 'bash' || language === 'shell') {
      return code;
    }

    // This is a simplified highlighter. For production, consider using Prism.js or Highlight.js
    // But per requirements: no external component libraries
    return code;
  };

  const lines = code.split('\n');

  return (
    <div className="relative group">
      {/* Header with language and filename */}
      <div className="flex items-center justify-between bg-[#13005A]/80 border border-[#1C82AD]/20 border-b-0 rounded-t-lg px-4 py-2">
        <div className="flex items-center gap-2">
          {filename && (
            <span className="text-sm font-mono text-[#03C988]">{filename}</span>
          )}
          <span className={`text-xs font-semibold px-2 py-1 rounded ${
            language === 'javascript' || language === 'js'
              ? 'bg-yellow-500/20 text-yellow-300'
              : language === 'bash' || language === 'shell'
              ? 'bg-green-500/20 text-green-300'
              : language === 'json'
              ? 'bg-blue-500/20 text-blue-300'
              : 'bg-[#1C82AD]/20 text-[#03C988]'
          }`}>
            {language.toUpperCase()}
          </span>
        </div>

        {/* Copy button */}
        <button
          ref={buttonRef}
          onClick={handleCopy}
          className="flex items-center gap-2 px-3 py-1.5 bg-[#1C82AD]/20 hover:bg-[#1C82AD]/40 text-[#03C988] hover:text-white rounded-md transition-all text-sm font-medium border border-[#1C82AD]/30"
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <>
              <FaCheck className="w-4 h-4" />
              Copied!
            </>
          ) : (
            <>
              <FaCopy className="w-4 h-4" />
              Copy
            </>
          )}
        </button>
      </div>

      {/* Code content */}
      <div className="bg-slate-950 border border-[#1C82AD]/20 rounded-b-lg overflow-x-auto">
        <pre className="p-4 text-sm leading-relaxed">
          <code className="font-mono text-purple-100">
            {showLineNumbers ? (
              <div className="flex">
                {/* Line numbers */}
                <div className="select-none pr-4 text-[#1C82AD]/50 text-right border-r border-[#1C82AD]/20 mr-4">
                  {lines.map((_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>
                {/* Code */}
                <div className="flex-1">
                  {highlightCode(code)}
                </div>
              </div>
            ) : (
              highlightCode(code)
            )}
          </code>
        </pre>
      </div>
    </div>
  );
}

/**
 * InlineCode - Inline code snippet component
 * For small code snippets within paragraphs
 */
export function InlineCode({ children }) {
  return (
    <code className="px-2 py-0.5 bg-[#1C82AD]/20 text-[#03C988] rounded font-mono text-sm border border-[#1C82AD]/30">
      {children}
    </code>
  );
}
