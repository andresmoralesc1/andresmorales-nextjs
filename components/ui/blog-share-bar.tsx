'use client';

import { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';

interface BlogShareBarProps {
  url: string;
  title: string;
  lang: 'es' | 'en' | 'pt';
}

export function BlogShareBar({ url, title, lang }: BlogShareBarProps) {
  const [copied, setCopied] = useState(false);

  const labels =
    lang === 'en'
      ? { share: 'Share', copy: 'Copy link', copied: 'Copied!' }
      : lang === 'pt'
      ? { share: 'Compartilhar', copy: 'Copiar link', copied: 'Copiado!' }
      : { share: 'Compartir', copy: 'Copiar enlace', copied: '¡Copiado!' };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-text mr-1">
        <Share2 className="w-3 h-3" />
        {labels.share}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-primary border border-[#E2D8CE] hover:border-theme-1 text-xs font-secondary font-bold text-secondary transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-700" />
            <span className="text-emerald-700">{labels.copied}</span>
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5 text-[#c2410c]" />
            <span>{labels.copy}</span>
          </>
        )}
      </button>
      <a
        href={linkedInUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center justify-center px-3 py-1.5 min-h-[36px] rounded-full bg-primary border border-[#E2D8CE] hover:border-theme-1 text-xs font-secondary font-bold text-secondary transition-colors"
        aria-label="LinkedIn"
      >
        in
      </a>
      <a
        href={xUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center justify-center px-3 py-1.5 min-h-[36px] rounded-full bg-primary border border-[#E2D8CE] hover:border-theme-1 text-xs font-secondary font-bold text-secondary transition-colors"
        aria-label="X"
      >
        𝕏
      </a>
    </div>
  );
}
