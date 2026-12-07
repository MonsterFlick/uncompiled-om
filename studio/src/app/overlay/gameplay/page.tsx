'use client';

import { useEffect, useState } from 'react';
import { useStudioEvents } from '@/hooks/useStudioEvents';
import { PulseLogo, Wordmark } from '@/components/PulseLogo';

function formatUptime(startedTs: number | null): string {
  if (!startedTs) return '00:00:00';
  const sec = Math.max(0, Math.floor((Date.now() - startedTs) / 1000));
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function GameplayOverlayPage() {
  const { state, activeShoutout } = useStudioEvents();
  const [sponsorIdx, setSponsorIdx] = useState(0);
  const [uptimeStr, setUptimeStr] = useState('00:00:00');

  const isDark = state?.theme !== 'light';
  const activeSponsors = (state?.sponsors || []).filter((s) => s.enabled !== false);
  const currentSponsor = activeSponsors[sponsorIdx % Math.max(1, activeSponsors.length)];

  useEffect(() => {
    if (activeSponsors.length <= 1) return;
    const ms = Math.max(3, state?.sponsorIntervalSec || 8) * 1000;
    const id = setInterval(() => setSponsorIdx((i) => (i + 1) % activeSponsors.length), ms);
    return () => clearInterval(id);
  }, [activeSponsors.length, state?.sponsorIntervalSec]);

  useEffect(() => {
    if (!state?.showUptime || !state?.uptimeStartedTs) return;
    setUptimeStr(formatUptime(state.uptimeStartedTs));
    const id = setInterval(() => setUptimeStr(formatUptime(state.uptimeStartedTs)), 1000);
    return () => clearInterval(id);
  }, [state?.showUptime, state?.uptimeStartedTs]);

  const cardBg = isDark
    ? 'bg-[#1F1736]/90 border-[#2F244D] text-[#FAF8F5] shadow-[0_18px_48px_-12px_rgba(10,6,20,0.65)]'
    : 'bg-white/95 border-[#E6DDF5] text-[#140E24] shadow-[0_18px_44px_-10px_rgba(109,40,217,0.14)]';
  const mutedText = isDark ? 'text-[#8A7FA0]' : 'text-[#554B66]';
  const accentText = isDark ? 'text-[#A78BFA]' : 'text-[#7C3AED]';
  const pillBg = isDark ? 'bg-[#A78BFA]/10' : 'bg-[#F3EEFF]';
  const borderCol = isDark ? 'border-[#2F244D]' : 'border-[#E6DDF5]';
  const accentBorder = isDark ? 'border-[#A78BFA]' : 'border-[#7C3AED]';

  const camPos = state?.camPos || 'bl';
  const camClass =
    camPos === 'br'
      ? 'bottom-[38px] right-[44px]'
      : camPos === 'tr'
        ? 'top-[96px] right-[44px]'
        : 'bottom-[38px] left-[44px]';
  const sponsorClass = camPos === 'br' ? 'bottom-[38px] left-[44px]' : 'bottom-[38px] right-[44px]';

  const game = state?.game?.trim() || '';
  const title = state?.title?.trim() || 'Live Session';

  return (
    <div className="relative w-[1920px] h-[1080px] overflow-hidden bg-transparent pointer-events-none select-none">
      {/* Subtle Corner Reticles */}
      <div className={`absolute top-6 left-6 w-5 h-5 border-t-[1.5px] border-l-[1.5px] rounded-tl-md opacity-70 ${borderCol}`} />
      <div className={`absolute top-6 right-6 w-5 h-5 border-t-[1.5px] border-r-[1.5px] rounded-tr-md opacity-70 ${borderCol}`} />
      <div className={`absolute bottom-6 left-6 w-5 h-5 border-b-[1.5px] border-l-[1.5px] rounded-bl-md opacity-70 ${borderCol}`} />
      <div className={`absolute bottom-6 right-6 w-5 h-5 border-b-[1.5px] border-r-[1.5px] rounded-br-md opacity-70 ${borderCol}`} />

      {/* Top Bar */}
      <header className="absolute top-8 left-11 right-11 flex items-center justify-between">
        <div className={`inline-flex items-center gap-3.5 px-5 py-2.5 rounded-full border ${cardBg}`}>
          <PulseLogo size={24} dark={isDark} />
          <Wordmark dark={isDark} className="text-[20px]" />
          <span className={`w-px h-4 ${isDark ? 'bg-[#2F244D]' : 'bg-[#E6DDF5]'}`} />
          <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.14em] uppercase">
            <span className="live-dot" />
            LIVE
          </span>
          {state?.showUptime && (
            <>
              <span className={`w-px h-4 ${isDark ? 'bg-[#2F244D]' : 'bg-[#E6DDF5]'}`} />
              <span className={`font-mono text-[11px] font-semibold tracking-[0.06em] ${mutedText}`}>
                {uptimeStr}
              </span>
            </>
          )}
        </div>

        <div className={`inline-flex items-center gap-3 px-5 py-2.5 rounded-full border ${cardBg}`}>
          <span className={`font-mono text-[10px] font-bold tracking-[0.14em] uppercase px-2.5 py-1 rounded-full ${pillBg} ${accentText}`}>
            {game ? 'PLAYING' : 'SESSION'}
          </span>
          <span className="text-[14px] font-semibold tracking-[-0.01em]">
            {game ? (title ? `${game} · ${title}` : game) : title}
          </span>
        </div>
      </header>

      {/* Webcam Frame */}
      {state?.showCam !== false && (
        <aside className={`absolute w-[448px] flex flex-col gap-2.5 ${camClass}`}>
          <div className={`relative w-[448px] h-[252px] rounded-[18px] border-[1.5px] bg-transparent ${borderCol}`}>
            <div className={`absolute -top-[1.5px] -left-[1.5px] w-7 h-7 border-t-[2.5px] border-l-[2.5px] rounded-tl-[18px] ${accentBorder}`} />
            <div className={`absolute -bottom-[1.5px] -right-[1.5px] w-7 h-7 border-b-[2.5px] border-r-[2.5px] rounded-br-[18px] ${accentBorder}`} />
          </div>
          <div className={`flex items-center justify-between px-4 py-2 rounded-xl border ${cardBg}`}>
            <span className="font-mono text-[12px] font-semibold tracking-[0.04em]">
              {state?.handle || '@uncompiled.om'}
            </span>
            <span className={`font-mono text-[10.5px] font-bold tracking-[0.12em] uppercase ${accentText}`}>
              KICK.COM
            </span>
          </div>
        </aside>
      )}

      {/* Lower-Third Shoutout Banner (On-Demand) */}
      {activeShoutout && (
        <div className={`absolute bottom-10 left-1/2 -translate-x-1/2 px-6 py-3.5 rounded-2xl border flex items-center gap-4 transition-all duration-300 ${cardBg}`}>
          <span className={`font-mono text-[10.5px] font-bold tracking-[0.14em] uppercase px-3 py-1 rounded-full ${pillBg} ${accentText}`}>
            {activeShoutout.badge}
          </span>
          <div>
            <div className="text-[16px] font-extrabold tracking-[-0.02em] leading-tight">
              {activeShoutout.headline}
            </div>
            <div className={`text-[12.5px] mt-0.5 ${mutedText}`}>{activeShoutout.subline}</div>
          </div>
        </div>
      )}

      {/* Non-Clickable Rotating Sponsor Card */}
      {state?.showSponsors !== false && currentSponsor && (
        <aside className={`absolute w-[390px] px-[18px] py-3.5 rounded-2xl border ${cardBg} ${sponsorClass}`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className={`font-mono text-[9.5px] font-bold tracking-[0.14em] uppercase ${mutedText}`}>
              SUPPORTED BY · {currentSponsor.badge}
            </span>
            <span className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full ${pillBg} ${accentText}`}>
              {currentSponsor.handle}
            </span>
          </div>
          <div className="text-[16px] font-extrabold tracking-[-0.02em] leading-snug">
            {currentSponsor.name}
          </div>
          <div className={`text-[12px] mt-0.5 leading-snug ${mutedText}`}>{currentSponsor.detail}</div>
        </aside>
      )}
    </div>
  );
}
