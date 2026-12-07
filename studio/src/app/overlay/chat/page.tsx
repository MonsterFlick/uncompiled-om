'use client';

import { useStudioEvents } from '@/hooks/useStudioEvents';

export default function KickChatOverlayPage() {
  const { state, chat } = useStudioEvents();
  const isDark = state?.theme !== 'light';

  return (
    <div className="w-[504px] h-[702px] overflow-hidden bg-transparent p-3 flex flex-col justify-end gap-2.5 pointer-events-none select-none">
      {chat.slice(-14).map((msg) => (
        <div
          key={msg.id}
          className={`px-4 py-2.5 rounded-2xl border transition-all duration-300 ${
            isDark
              ? 'bg-[#1F1736]/90 border-[#2F244D] text-[#FAF8F5]'
              : 'bg-white/95 border-[#E6DDF5] text-[#140E24]'
          }`}
        >
          <div className="flex items-center gap-2 mb-0.5">
            {msg.badge && (
              <span
                className={`font-mono text-[9.5px] font-bold tracking-[0.1em] uppercase px-2 py-0.5 rounded-full ${
                  isDark ? 'bg-[#A78BFA]/15 text-[#A78BFA]' : 'bg-[#F3EEFF] text-[#6D28D9]'
                }`}
              >
                {msg.badge}
              </span>
            )}
            <span
              className="font-mono text-[12px] font-bold tracking-[0.02em]"
              style={{ color: msg.color || (isDark ? '#A78BFA' : '#7C3AED') }}
            >
              {msg.username}
            </span>
          </div>
          <p className={`text-[14px] leading-snug ${isDark ? 'text-[#FAF8F5]/95' : 'text-[#140E24]'}`}>
            {msg.text}
          </p>
        </div>
      ))}
    </div>
  );
}
