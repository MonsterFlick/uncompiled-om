'use client';

import { useEffect, useState } from 'react';
import { useStudioEvents } from '@/hooks/useStudioEvents';
import { PulseLogo, Wordmark } from '@/components/PulseLogo';

export default function JustChattingOverlayPage() {
  const { state, activeShoutout } = useStudioEvents();
  const [sponsorIdx, setSponsorIdx] = useState(0);

  const isDark = state?.theme !== 'light';
  const activeSponsors = (state?.sponsors || []).filter((s) => s.enabled !== false);
  const currentSponsor = activeSponsors[sponsorIdx % Math.max(1, activeSponsors.length)];

  useEffect(() => {
    if (activeSponsors.length <= 1) return;
    const ms = Math.max(3, state?.sponsorIntervalSec || 8) * 1000;
    const id = setInterval(() => setSponsorIdx((i) => (i + 1) % activeSponsors.length), ms);
    return () => clearInterval(id);
  }, [activeSponsors.length, state?.sponsorIntervalSec]);

  const bg = isDark ? '#140E24' : '#FAF8F5';
  const cardBg = isDark
    ? 'bg-[#1F1736]/90 border-[#2F244D] text-[#FAF8F5]'
    : 'bg-white/95 border-[#E6DDF5] text-[#140E24]';
  const mutedText = isDark ? 'text-[#8A7FA0]' : 'text-[#554B66]';
  const accentText = isDark ? 'text-[#A78BFA]' : 'text-[#7C3AED]';
  const pillBg = isDark ? 'bg-[#A78BFA]/10 border-[#2F244D]' : 'bg-[#F3EEFF] border-[#E6DDF5]';
  const borderCol = isDark ? 'border-[#2F244D]' : 'border-[#E6DDF5]';
  const accentBorder = isDark ? 'border-[#A78BFA]' : 'border-[#7C3AED]';

  const topic = state?.game?.trim() && state?.title?.trim()
    ? `${state.game} · ${state.title}`
    : state?.title || state?.game || 'Just Chatting · Open Desk';

  return (
    <div className="relative w-[1920px] h-[1080px] overflow-hidden bg-transparent pointer-events-none select-none">
      {/* SVG-Masked Matte with Rounded Transparent Cutouts */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <mask id="uom-jc-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <rect x="0" y="0" width="1920" height="1080" fill="white" />
            <rect x="64" y="152" width="1248" height="702" rx="20" fill="black" />
            <rect x="1352" y="152" width="504" height="702" rx="20" fill="black" />
          </mask>
        </defs>
      </svg>

      <div
        className="absolute inset-0 z-0"
        style={{ background: bg, mask: 'url(#uom-jc-mask)', WebkitMask: 'url(#uom-jc-mask)' }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: isDark
              ? 'linear-gradient(to right, rgba(167,139,250,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(167,139,250,0.045) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(124,58,237,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(124,58,237,0.035) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }}
        />
      </div>

      {/* Header */}
      <header className={`absolute top-12 left-16 right-16 h-[68px] flex items-center justify-between z-10 ${isDark ? 'text-[#FAF8F5]' : 'text-[#140E24]'}`}>
        <div className="flex items-center gap-5">
          <PulseLogo size={32} dark={isDark} />
          <Wordmark dark={isDark} className="text-[30px]" />
          <span className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-full border font-mono text-[11.5px] font-bold tracking-[0.14em] uppercase ${cardBg}`}>
            <span className="live-dot" />
            LIVE ON KICK
          </span>
        </div>

        <div className={`inline-flex items-center gap-3.5 px-6 py-3 rounded-full border ${cardBg}`}>
          <span className={`font-mono text-[11px] font-bold tracking-[0.14em] uppercase ${accentText}`}>SESSION</span>
          <span className="text-[16px] font-semibold">{topic}</span>
        </div>
      </header>

      {/* Main Cam Border */}
      <div className={`absolute top-[152px] left-[64px] w-[1248px] h-[702px] rounded-[20px] border-[1.5px] z-10 ${borderCol}`}>
        <div className={`absolute -top-[1.5px] -left-[1.5px] w-8 h-8 border-t-[2.5px] border-l-[2.5px] rounded-tl-[20px] ${accentBorder}`} />
        <div className={`absolute -bottom-[1.5px] -right-[1.5px] w-8 h-8 border-b-[2.5px] border-r-[2.5px] rounded-br-[20px] ${accentBorder}`} />
      </div>

      {/* Live Chat Safe Zone */}
      <div className={`absolute top-[152px] left-[1352px] w-[504px] h-[702px] rounded-[20px] border-[1.5px] z-10 ${borderCol}`}>
        <span className={`absolute -top-3 left-6 px-3.5 py-1 rounded-full border font-mono text-[11px] font-bold tracking-[0.14em] uppercase ${isDark ? 'bg-[#1F1736]' : 'bg-white'} ${borderCol} ${accentText}`}>
          LIVE CHAT
        </span>
      </div>

      {/* On-Demand Shoutout Pill */}
      {activeShoutout && (
        <div className={`absolute bottom-[132px] left-[96px] z-20 px-6 py-3 rounded-2xl border flex items-center gap-4 ${cardBg}`}>
          <span className={`font-mono text-[10.5px] font-bold tracking-[0.14em] uppercase px-3 py-1 rounded-full border ${pillBg} ${accentText}`}>
            {activeShoutout.badge}
          </span>
          <div>
            <div className="text-[16px] font-extrabold leading-tight">{activeShoutout.headline}</div>
            <div className={`text-[12.5px] ${mutedText}`}>{activeShoutout.subline}</div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className={`absolute bottom-12 left-16 right-16 h-16 px-7 rounded-2xl border flex items-center justify-between z-10 ${cardBg}`}>
        <span className={`font-serif italic text-[26px] ${accentText}`}>
          {state?.tagline || 'Live. Unedited. Real time.'}
        </span>

        {state?.showSponsors !== false && currentSponsor && (
          <div className={`inline-flex items-center gap-3 px-4 py-2 rounded-full border ${pillBg}`}>
            <span className={`font-mono text-[10px] font-bold tracking-[0.14em] uppercase ${accentText}`}>SPONSOR</span>
            <span className="text-[14px] font-extrabold">{currentSponsor.name}</span>
            <span className={`text-[13px] ${mutedText}`}>{currentSponsor.detail}</span>
            <span className={`font-mono text-[12px] font-bold ${accentText}`}>{currentSponsor.handle}</span>
          </div>
        )}

        <div className={`flex items-center gap-6 font-mono text-[13px] font-semibold tracking-[0.08em] ${mutedText}`}>
          <strong className={isDark ? 'text-[#FAF8F5]' : 'text-[#140E24]'}>
            {state?.handle || '@uncompiled.om'}
          </strong>
          <span>kick.com/uncompiled-om</span>
        </div>
      </footer>
    </div>
  );
}
