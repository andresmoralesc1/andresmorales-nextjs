'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Gauge, ArrowRight } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';

interface Props {
  locale?: string;
  t: Dictionary['speedAudit'];
}

export function SpeedAuditTeaser({ locale = 'es', t }: Props) {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = url.trim();
    if (!clean) return;

    setIsSubmitting(true);
    const targetPath = locale === 'en' ? '/audit' : `/${locale}/audit`;
    router.push(`${targetPath}?url=${encodeURIComponent(clean)}`);
  };

  return (
    <section id="speed-audit" className="relative z-20 -mt-8 sm:-mt-12 mb-16 sm:mb-20 scroll-mt-24">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-primary border border-[#E2D8CE] p-6 sm:p-10 md:p-12 shadow-[0_14px_36px_-14px_rgba(30,24,16,0.10)] text-secondary">
          {/* Crisp editorial hairline accent */}
          <div className="absolute inset-x-0 top-0 h-1 bg-theme-1" aria-hidden="true" />

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Copy & Value Proposition */}
            <div className="lg:col-span-7 space-y-3.5">
              <p className="text-xs uppercase tracking-widest text-[#c2410c] font-secondary font-bold">
                {t.badge}
              </p>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-secondary leading-tight font-heading">
                {t.teaserTitle}
              </h2>

              <p className="text-sm sm:text-base text-text leading-relaxed max-w-2xl">
                {t.teaserDesc}
              </p>
            </div>

            {/* Right Column: Clean Editorial Audit Form */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#E2D8CE] p-5 sm:p-6">
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#c2410c] mb-1.5">
                  {t.inputLabel}
                </p>
                <p className="text-sm text-secondary mb-3.5 font-semibold">
                  {t.inputPrompt}
                </p>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="relative">
                    <input
                      type="text"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder={t.inputPlaceholder}
                      inputMode="url"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck="false"
                      required
                      className="w-full px-4 py-3.5 min-h-[46px] rounded-xl bg-primary border border-[#D8CEC3] text-secondary placeholder:text-text/60 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-theme-1 focus:border-theme-1 transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !url.trim()}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[46px] rounded-xl bg-theme-1 hover:bg-theme-2 text-secondary font-secondary font-bold text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Gauge className="w-4 h-4" />
                    <span>{isSubmitting ? t.btnScanning : t.btnSubmit}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <p className="text-[11px] text-text text-center mt-3">
                  {t.trustNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
