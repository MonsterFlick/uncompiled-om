'use client';

import { useStudioEvents } from '@/hooks/useStudioEvents';
import { PulseLogo } from '@/components/PulseLogo';

const TYPE_LABEL: Record<string, string> = {
  follow: 'NEW FOLLOWER',
  sub: 'NEW SUBSCRIBER',
  gift: 'GIFTED SUBS',
  tip: 'CHANNEL TIP',
};

export default function AlertsOverlayPage() {
  const { state, activeAlert } = useStudioEvents();
  const isDark = state?.theme !== 'light';

  return (
    <div className="w-[1920px] h-[1080px] overflow-hidden bg-transparent relative pointer-events-none select-none">
      {activeAlert && (
        <div
          className={`absolute top-12 left-1/2 -translate-x-1/2 px-6 py-4 rounded-2xl border flex items-center gap-4 transition-all duration-300 ${
            isDark
              ? 'bg-[#1F1736]/95 border-[#A78BFA] text-[#FAF8F5] shadow-[0_18px_48px_-10px_rgba(124,58,237,0.35)]'
              : 'bg-white/95 border-[#7C3AED] text-[#140E24] shadow-[0_18px_44px_-10px_rgba(109,40,217,0.22)]'
          }`}
        >
          <div
            className={`w-11 h-11 rounded-xl border flex items-center justify-center ${
              isDark ? 'bg-[#140E24] border-[#2F244D]' : 'bg-[#F3EEFF] border-[#E6DDF5]'
            }`}
          >
            <PulseLogo size={26} dark={isDark} />
          </div>
          <div>
            <div
              className={`font-mono text-[10px] font-bold tracking-[0.14em] uppercase ${
                isDark ? 'text-[#A78BFA]' : 'text-[#7C3AED]'
              }`}
            >
              {TYPE_LABEL[activeAlert.type] || 'CHANNEL EVENT'}
            </div>
            <div className="text-[18px] font-extrabold tracking-[-0.02em] leading-tight">
              {activeAlert.title}
            </div>
            <div className={`text-[13px] ${isDark ? 'text-[#8A7FA0]' : 'text-[#554B66]'}`}>
              {activeAlert.subtitle}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
