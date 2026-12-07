'use client';

import { useEffect, useState } from 'react';
import { useStudioEvents } from '@/hooks/useStudioEvents';
import { PulseLogo, Wordmark } from '@/components/PulseLogo';

const MODES = {
  starting: {
    badge: 'STARTING SOON',
    line1: 'Starting soon.',
    line2: 'Settling in for a live session.',
    sub: 'Audio check and workspace setup in progress.',
  },
  brb: {
    badge: 'BE RIGHT BACK',
    line1: 'Be right back.',
    line2: 'Stepping away for a quick break.',
    sub: 'Stream resumes shortly. Stay comfortable.',
  },
  ending: {
    badge: 'STREAM ENDING',
    line1: 'Thanks for watching.',
    line2: 'See you on the next live stream.',
    sub: 'Follow @uncompiled.om on Kick for the next session.',
  },
};

export default function StatusOverlayPage() {
  const { state } = useStudioEvents();
  const [countdownText, setCountdownText] = useState<string | null>(null);
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  const isDark = state?.theme !== 'light';
  const mode = MODES[state?.statusMode || 'starting'] || MODES.starting;
  const activeSponsors = (state?.sponsors || []).filter((s) => s.enabled !== false);

  useEffect(() => {
    if (!state?.countdownTargetTs) {
      setCountdownText(null);
      return;
    }
    const tick = () => {
      const diff = Math.max(0, Math.round((state.countdownTargetTs! - Date.now()) / 1000));
      const m = String(Math.floor(diff / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setCountdownText(`${m}:${s}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [state?.countdownTargetTs]);

  useEffect(() => {
    if (activeSponsors.length <= 1) return;
    const id = setInterval(() => setActiveCardIdx((i) => (i + 1) % activeSponsors.length), 6000);
    return () => clearInterval(id);
  }, [activeSponsors.length]);

  const mutedText = isDark ? 'text-[#8A7FA0]' : 'text-[#554B66]';
  const accentText = isDark ? 'text-[#A78BFA]' : 'text-[#7C3AED]';
  const borderCol = isDark ? 'border-[#2F244D]' : 'border-[#E6DDF5]';

  return (
    <div
      className={`relative w-[1920px] h-[1080px] flex items-center justify-center overflow-hidden pointer-events-none select-none ${
        isDark ? 'bg-[#140E24] text-[#FAF8F5]' : 'bg-[#FAF8F5] text-[#140E24]'
      }`}
    >
      <main
        className={`relative z-10 w-[1640px] h-[840px] rounded-[32px] border-[1.5px] px-[104px] py-[84px] flex flex-col justify-between ${
          isDark ? 'bg-[#1F1736]/90 border-[#2F244D]' : 'bg-white/95 border-[#E6DDF5]'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <PulseLogo size={38} dark={isDark} />
            <Wordmark dark={isDark} className="text-[36px]" />
          </div>
          <span
            className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border font-mono text-[13px] font-bold tracking-[0.14em] uppercase ${
              isDark ? 'bg-[#A78BFA]/10 border-[#2F244D] text-[#A78BFA]' : 'bg-[#F3EEFF] border-[#E6DDF5] text-[#6D28D9]'
            }`}
          >
            <span className="live-dot" />
            {mode.badge}
          </span>
        </div>

        <div className="max-w-[1120px]">
          <div className="text-[92px] font-extrabold tracking-[-0.04em] leading-[1.04]">{mode.line1}</div>
          <div className={`font-serif italic text-[100px] tracking-[-0.02em] leading-[1.04] ${accentText}`}>
            {state?.statusSubtitle || (state?.game ? `${mode.line2} · ${state.game}` : mode.line2)}
          </div>
          <div className="mt-8 flex items-center gap-5">
            {countdownText && (
              <div
                className={`px-6 py-3 rounded-full border font-mono text-[22px] font-bold tracking-[0.06em] ${
                  isDark ? 'bg-[#140E24] border-[#2F244D]' : 'bg-[#FAF8F5] border-[#E6DDF5]'
                }`}
              >
                {countdownText}
              </div>
            )}
            <p className={`text-[22px] ${mutedText}`}>{mode.sub}</p>
          </div>
        </div>

        {state?.showSponsors !== false && activeSponsors.length > 0 && (
          <section className="flex flex-col gap-3">
            <div className={`font-mono text-[10.5px] font-bold tracking-[0.16em] uppercase ${mutedText}`}>
              SUPPORTED BY
            </div>
            <div
              className="grid gap-4"
              style={{ gridTemplateColumns: `repeat(${Math.min(3, activeSponsors.length)}, 1fr)` }}
            >
              {activeSponsors.map((s, idx) => (
                <div
                  key={s.id}
                  className={`rounded-2xl border px-5 py-4 flex flex-col gap-1.5 transition-colors duration-500 ${
                    isDark ? 'bg-[#140E24]' : 'bg-[#FAF8F5]'
                  } ${
                    idx === activeCardIdx
                      ? isDark
                        ? 'border-[#A78BFA]'
                        : 'border-[#7C3AED]'
                      : borderCol
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[18px] font-extrabold tracking-[-0.02em]">{s.name}</span>
                    <span
                      className={`font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        isDark ? 'bg-[#A78BFA]/10 text-[#A78BFA]' : 'bg-[#F3EEFF] text-[#6D28D9]'
                      }`}
                    >
                      {s.handle}
                    </span>
                  </div>
                  <div className={`text-[13.5px] ${mutedText}`}>{s.detail}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className={`flex items-center justify-between pt-6 border-t font-mono text-[15px] font-semibold tracking-[0.08em] ${borderCol} ${mutedText}`}>
          <span>KICK.COM/UNCOMPILED-OM</span>
          <span>{(state?.handle || '@uncompiled.om').toUpperCase()}</span>
        </div>
      </main>
    </div>
  );
}
