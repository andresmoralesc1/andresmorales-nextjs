'use client';

import { useEffect } from 'react';

interface BlogCodeEnhancerProps {
  lang?: 'es' | 'en' | 'pt';
}

export function BlogCodeEnhancer({ lang = 'es' }: BlogCodeEnhancerProps) {
  useEffect(() => {
    const labels =
      lang === 'en'
        ? { copy: 'Copy', copied: 'Copied!' }
        : lang === 'pt'
        ? { copy: 'Copiar', copied: 'Copiado!' }
        : { copy: 'Copiar', copied: '¡Copiado!' };

    const preBlocks = document.querySelectorAll('article pre');

    preBlocks.forEach((pre) => {
      if (pre.getAttribute('data-enhanced') === 'true') return;
      pre.setAttribute('data-enhanced', 'true');

      const codeEl = pre.querySelector('code');
      const langClass = codeEl?.className.match(/language-([a-z0-9+-]+)/i)?.[1];

      const wrapper = document.createElement('div');
      wrapper.className =
        'my-7 rounded-xl overflow-hidden border border-[#2a2520] bg-[#141419] shadow-[0_14px_34px_-12px_rgba(30,24,16,0.28)]';

      const header = document.createElement('div');
      header.className =
        'flex items-center justify-between px-4 py-2.5 bg-[#1c1b22] border-b border-white/10 text-xs text-zinc-400 select-none';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-3';

      const dots = document.createElement('div');
      dots.className = 'flex items-center gap-1.5';
      dots.innerHTML = `
        <span class="w-2.5 h-2.5 rounded-full bg-[#ff5f56] inline-block"></span>
        <span class="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] inline-block"></span>
        <span class="w-2.5 h-2.5 rounded-full bg-[#27c93f] inline-block"></span>
      `;
      left.appendChild(dots);

      if (langClass) {
        const badge = document.createElement('span');
        badge.className =
          'text-[10px] font-mono uppercase tracking-wider text-zinc-400/90 px-1.5 py-0.5 rounded bg-white/5';
        badge.textContent = langClass;
        left.appendChild(badge);
      }

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className =
        'flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 text-zinc-200 hover:text-white transition-colors text-[11px] font-mono cursor-pointer border border-white/10';
      const copyIcon =
        '<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>';
      const checkIcon =
        '<svg class="w-3 h-3 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>';

      copyBtn.innerHTML = `${copyIcon}<span>${labels.copy}</span>`;

      copyBtn.addEventListener('click', async () => {
        const code = (codeEl as HTMLElement)?.innerText || (pre as HTMLElement).innerText || '';
        try {
          await navigator.clipboard.writeText(code);
          copyBtn.innerHTML = `${checkIcon}<span class="text-emerald-400 font-bold">${labels.copied}</span>`;
          setTimeout(() => {
            copyBtn.innerHTML = `${copyIcon}<span>${labels.copy}</span>`;
          }, 2000);
        } catch {
          // clipboard permission denied — fail silently
        }
      });

      header.appendChild(left);
      header.appendChild(copyBtn);

      pre.parentNode?.insertBefore(wrapper, pre);
      wrapper.appendChild(header);
      wrapper.appendChild(pre);

      pre.classList.add('!my-0', '!border-0', '!rounded-none', '!bg-transparent', '!shadow-none');
    });
  }, [lang]);

  return null;
}
