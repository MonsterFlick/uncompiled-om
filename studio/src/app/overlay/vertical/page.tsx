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

export default function VerticalOverlayPage() {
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
  const dividerCol = isDark ? 'bg-[#2F244D]' : 'bg-[#E6DDF5]';

  const game = state?.game?.trim() || '';
  const title = state?.title?.trim() || 'Live Session';

  return (
    <div className="relative w-[1080px] h-[1920px] overflow-hidden bg-transparent pointer-events-none select-none">
      {/* Subtle Outer Corner Reticles */}
      <div className={`absolute top-8 left-8 w-7 h-7 border-t-[2px] border-l-[2px] rounded-tl-lg opacity-75 ${borderCol}`} />
      <div className={`absolute top-8 right-8 w-7 h-7 border-t-[2px] border-r-[2px] rounded-tr-lg opacity-75 ${borderCol}`} />
      <div className={`absolute bottom-8 left-8 w-7 h-7 border-b-[2px] border-l-[2px] rounded-bl-lg opacity-75 ${borderCol}`} />
      <div className={`absolute bottom-8 right-8 w-7 h-7 border-b-[2px] border-r-[2px] rounded-br-lg opacity-75 ${borderCol}`} />

      {/* Top Brand + Live Bar (safe below mobile status bar) */}
      <header className="absolute top-[72px] left-10 right-10 flex flex-col items-center gap-4">
        <div className={`inline-flex items-center gap-4 px-7 py-3.5 rounded-full border ${cardBg}`}>
          <PulseLogo size={28} dark={isDark} />
          <Wordmark dark={isDark} className="text-[26px]" />
          <span className={`w-px h-5 ${dividerCol}`} />
          <span className="inline-flex items-center gap-2.5 font-mono text-[13px] font-bold tracking-[0.14em] uppercase">
            <span className="live-dot" />
            LIVE
          </span>
          {state?.showUptime && (
            <>
              <span className={`w-px h-5 ${dividerCol}`} />
              <span className={`font-mono text-[13px] font-semibold tracking-[0.06em] ${mutedText}`}>
                {uptimeStr}
              </span>
            </>
          )}
        </div>

        {/* Game / Topic Pill */}
        <div className={`inline-flex items-center gap-3.5 px-6 py-2.5 rounded-full border max-w-[960px] ${cardBg}`}>
          <span className={`font-mono text-[11px] font-bold tracking-[0.14em] uppercase px-3 py-1 rounded-full shrink-0 ${pillBg} ${accentText}`}>
            {game ? 'PLAYING' : 'SESSION'}
          </span>
          <span className="font-sans text-[18px] font-semibold tracking-[-0.01em] truncate">
            {game || title}
          </span>
        </div>
      </header>

      {/* Active Shoutout Toast (upper-middle, clear of UI) */}
      {activeShoutout && (
        <div className="absolute top-[280px] left-1/2 -translate-x-1/2">
          <div className={`inline-flex items-center gap-3.5 px-7 py-3.5 rounded-full border ${cardBg}`}>
            <span className={`font-mono text-[11px] font-bold tracking-[0.14em] uppercase px-3 py-1 rounded-full ${pillBg} ${accentText}`}>
              {activeShoutout.badge || 'LIVE'}
            </span>
            <div className="font-sans text-[19px] font-semibold leading-tight">
              {activeShoutout.headline}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Bottom Brand / Sponsor Pill (safely above YouTube Shorts Live UI) */}
      <footer className="absolute bottom-[260px] left-1/2 -translate-x-1/2">
        <div className={`inline-flex items-center gap-3 px-6 py-2.5 rounded-full border ${cardBg}`}>
          {currentSponsor ? (
            <>
              <span className={`font-mono text-[11px] font-bold tracking-[0.14em] uppercase ${accentText}`}>
                {currentSponsor.badge || 'PARTNER'}
              </span>
              <span className={`w-px h-4 ${dividerCol}`} />
              <span className="font-mono text-[14px] font-semibold tracking-[0.02em]">
                {currentSponsor.name}
              </span>
            </>
          ) : (
            <span className={`font-mono text-[13px] font-semibold tracking-[0.08em] ${mutedText}`}>
              omthakur.in
            </span>
          )}
        </div>
      </footer>
    </div>
  );
}
