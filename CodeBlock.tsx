import { useEffect, useState } from "react";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-css";
import "prismjs/components/prism-markup"; // HTML
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CodeBlockProps {
  code: string;
  language: "html" | "css" | "javascript" | "json";
  className?: string;
}

export function CodeBlock({ code, language, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  
  const displayCode = code.split('\n').slice(0, 30).join('\n') + (code.split('\n').length > 30 ? '\n...' : '');

  useEffect(() => {
    Prism.highlightAll();
  }, [displayCode, language]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("relative group rounded-xl overflow-hidden border border-border bg-[#2d2d2d] shadow-lg", className)}>
      <div className="absolute top-3 right-3 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={handleCopy}
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors backdrop-blur-sm"
          title="Copy to clipboard"
        >
          {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      <div className="relative max-h-[500px] overflow-auto custom-scrollbar">
        <pre className={`!m-0 !p-6 !bg-transparent language-${language} whitespace-pre`}>
          <code className={`language-${language} whitespace-pre`}>{displayCode}</code>
        </pre>
      </div>
      {/* Fixed gradients positioned relative to the outer container */}
      <div className="absolute inset-0 pointer-events-none z-20">
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#2d2d2d] via-[#2d2d2d]/80 to-transparent" />
        <div className="absolute top-0 bottom-0 right-0 w-16 bg-gradient-to-l from-[#2d2d2d] via-[#2d2d2d]/80 to-transparent" />
      </div>
    </div>
  );
}
