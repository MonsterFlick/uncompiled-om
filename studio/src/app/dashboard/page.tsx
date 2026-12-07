'use client';

import { useEffect, useState } from 'react';
import type { StudioState } from '@/lib/stream-store';
import type { ObsStatus } from '@/lib/obs-client';
import type { KickChatStatus } from '@/lib/kick-chat';
import { PulseLogo, Wordmark } from '@/components/PulseLogo';

const GAME_PRESETS = ['Hollow Knight', 'Valorant', 'Elden Ring', 'GTA V', 'Just Chatting', ''];

export default function DashboardPage() {
  const [state, setState] = useState<StudioState | null>(null);
  const [lanUrls, setLanUrls] = useState<string[]>([]);
  const [obs, setObs] = useState<ObsStatus | null>(null);
  const [kickChat, setKickChat] = useState<KickChatStatus | null>(null);
  const [tab, setTab] = useState<'controls' | 'sponsors' | 'social' | 'urls'>('controls');
  const [toast, setToast] = useState<string>('READY');
  const [customShout, setCustomShout] = useState({ badge: 'NOTE', headline: '', subline: '' });
  const [minsInput, setMinsInput] = useState(5);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? 'READY' : c)), 1800);
  };

  async function refreshAll() {
    const [stRes, obsRes, kickRes] = await Promise.all([
      fetch('/api/state').then((r) => r.json()),
      fetch('/api/obs').then((r) => r.json()),
      fetch('/api/kick/chat').then((r) => r.json()),
    ]);
    setState(stRes.state);
    setLanUrls(stRes.lanUrls || []);
    setMinsInput(stRes.state?.countdownMins || 5);
    setObs(obsRes);
    setKickChat(kickRes);
  }

  useEffect(() => {
    refreshAll().catch(() => {});
  }, []);

  async function updateState(partial: Partial<StudioState>) {
    if (!state) return;
    const optimistic = { ...state, ...partial };
    setState(optimistic);
    const res = await fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial),
    }).then((r) => r.json());
    setState(res.state);
    notify('SYNCED LIVE');
  }

  async function obsAction(action: string, extra: Record<string, unknown> = {}) {
    const res = await fetch('/api/obs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...extra }),
    }).then((r) => r.json());
    if (!res.error) setObs(res);
    notify(res.error ? 'OBS OFFLINE' : 'OBS UPDATED');
  }

  async function triggerAlert(type: 'follow' | 'sub' | 'gift' | 'tip', title: string, subtitle: string) {
    await fetch('/api/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'alert', type, title, subtitle }),
    });
    notify(`ALERT: ${type.toUpperCase()}`);
  }

  async function triggerShoutout(badge: string, headline: string, subline: string) {
    await fetch('/api/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'shoutout', badge, headline, subline, durationSec: 8 }),
    });
    notify('SHOUTOUT LIVE (8s)');
  }

  async function kickAction(action: 'connect' | 'disconnect' | 'test') {
    const res = await fetch('/api/kick/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, slug: state?.kickSlug || 'uncompiled-om' }),
    }).then((r) => r.json());
    if (action !== 'test') setKickChat(res);
    notify(action === 'test' ? 'TEST CHAT SENT' : res.connected ? 'KICK CHAT LIVE' : 'KICK DISCONNECTED');
  }

  function downloadPromoPng(kind: 'vod' | 'story') {
    const w = kind === 'vod' ? 1280 : 1080;
    const h = kind === 'vod' ? 720 : 1920;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx || !state) return;

    ctx.fillStyle = '#140E24';
    ctx.fillRect(0, 0, w, h);

    // Subtle radial violet glow
    const grad = ctx.createRadialGradient(w * 0.85, h * 0.15, 10, w * 0.85, h * 0.15, w * 0.65);
    grad.addColorStop(0, 'rgba(124, 58, 237, 0.28)');
    grad.addColorStop(1, 'rgba(20, 14, 36, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Card frame
    const pad = kind === 'vod' ? 56 : 72;
    ctx.fillStyle = 'rgba(31, 23, 54, 0.82)';
    ctx.strokeStyle = '#2F244D';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad, kind === 'vod' ? pad : 240, w - pad * 2, kind === 'vod' ? h - pad * 2 : h - 560, 28);
    ctx.fill();
    ctx.stroke();

    // Brand label
    ctx.fillStyle = '#FAF8F5';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('uncompiled.om', pad + 48, (kind === 'vod' ? pad : 240) + 74);

    // Game & Title
    const textY = kind === 'vod' ? 350 : 860;
    ctx.fillStyle = '#FAF8F5';
    ctx.font = `800 ${kind === 'vod' ? 76 : 82}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(state.game || 'Live Session', pad + 48, textY);

    ctx.fillStyle = '#A78BFA';
    ctx.font = `italic 400 ${kind === 'vod' ? 62 : 66}px "Instrument Serif", Georgia, serif`;
    ctx.fillText(state.title || 'Live. Unedited. Real time.', pad + 48, textY + 86);

    ctx.fillStyle = '#8A7FA0';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText('KICK.COM/UNCOMPILED-OM  ·  @UNCOMPILED.OM', pad + 48, kind === 'vod' ? h - pad - 44 : h - 380);

    const link = document.createElement('a');
    link.download = `uncompiled-${kind}-${w}x${h}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    notify(`DOWNLOADED ${w}x${h}`);
  }

  if (!state) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#140E24] flex items-center justify-center font-mono text-xs uppercase tracking-widest">
        Loading Stream Studio...
      </div>
    );
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3456';

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#140E24] px-4 sm:px-8 py-6 pb-20">
      <div className="max-w-6xl mx-auto flex flex-col gap-5">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6DDF5]">
          <div className="flex items-center gap-3">
            <PulseLogo size={28} dark={false} />
            <Wordmark dark={false} className="text-[22px]" />
            <span className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase px-3 py-1 rounded-full bg-[#F3EEFF] border border-[#E6DDF5] text-[#6D28D9]">
              STUDIO REMOTE
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {lanUrls[0] && (
              <span className="hidden sm:inline-block font-mono text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white border border-[#E6DDF5] text-[#554B66]">
                Phone Wi-Fi: {lanUrls[0]}
              </span>
            )}
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold px-3.5 py-1.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669]">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              {toast}
            </span>
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap gap-2">
          {(
            [
              ['controls', 'Stream Deck & Live'],
              ['sponsors', 'Sponsors'],
              ['social', 'Social Promo'],
              ['urls', 'OBS URLs'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-full text-xs font-mono font-bold uppercase tracking-[0.08em] border transition ${
                tab === key
                  ? 'bg-[#140E24] text-[#FAF8F5] border-[#140E24]'
                  : 'bg-white text-[#554B66] border-[#E6DDF5] hover:border-[#7C3AED]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {tab === 'controls' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* OBS WebSocket Stream Deck */}
            <section className="bg-white border border-[#E6DDF5] rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-extrabold text-base tracking-tight">OBS Stream Deck</h2>
                  <p className="text-xs text-[#554B66]">Control scenes, mic &amp; stream via OBS WebSocket v5</p>
                </div>
                <span
                  className={`font-mono text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                    obs?.connected
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                      : 'bg-[#FAF8F5] border-[#E6DDF5] text-[#8A7FA0]'
                  }`}
                >
                  {obs?.connected ? 'CONNECTED' : 'DISCONNECTED'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={state.obsWsUrl}
                  onChange={(e) => setState({ ...state, obsWsUrl: e.target.value })}
                  placeholder="ws://127.0.0.1:4455"
                  className="px-3 py-2 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] text-xs font-mono"
                />
                <input
                  type="password"
                  value={state.obsWsPassword}
                  onChange={(e) => setState({ ...state, obsWsPassword: e.target.value })}
                  placeholder="WS Password (optional)"
                  className="px-3 py-2 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => obsAction('connect', { url: state.obsWsUrl, password: state.obsWsPassword })}
                  className="px-4 py-2 rounded-xl bg-[#140E24] text-[#FAF8F5] font-mono text-[11px] font-bold uppercase tracking-wider hover:bg-[#6D28D9]"
                >
                  Connect OBS
                </button>
              </div>

              {obs?.connected ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    {obs.scenes.map((sc) => (
                      <button
                        key={sc}
                        type="button"
                        onClick={() => obsAction('scene', { sceneName: sc })}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                          obs.currentScene === sc
                            ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                            : 'bg-[#FAF8F5] text-[#140E24] border-[#E6DDF5]'
                        }`}
                      >
                        {sc}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => obsAction('toggleMic')}
                      className="px-3.5 py-2 rounded-full border border-[#E6DDF5] bg-[#FAF8F5] font-mono text-[11px] font-bold uppercase"
                    >
                      {obs.micMuted ? 'Unmute Mic' : 'Mute Mic'}
                    </button>
                    <button
                      type="button"
                      onClick={() => obsAction('toggleStream')}
                      className={`px-3.5 py-2 rounded-full font-mono text-[11px] font-bold uppercase ${
                        obs.streaming ? 'bg-[#DC2626] text-white' : 'bg-[#140E24] text-[#FAF8F5]'
                      }`}
                    >
                      {obs.streaming ? 'Stop Stream' : 'Start Stream'}
                    </button>
                    <button
                      type="button"
                      onClick={() => obsAction('toggleRecord')}
                      className="px-3.5 py-2 rounded-full border border-[#E6DDF5] bg-[#FAF8F5] font-mono text-[11px] font-bold uppercase"
                    >
                      {obs.recording ? 'Stop Record' : 'Record'}
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#8A7FA0]">
                  In OBS: Tools -&gt; WebSocket Server Settings -&gt; Enable WebSocket Server (port 4455).
                </p>
              )}
            </section>

            {/* Game & Session Controls */}
            <section className="bg-white border border-[#E6DDF5] rounded-2xl p-5 flex flex-col gap-4">
              <div>
                <h2 className="font-extrabold text-base tracking-tight">Game &amp; Session</h2>
                <p className="text-xs text-[#554B66]">Updates all live overlays instantaneously via SSE.</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {GAME_PRESETS.map((g) => (
                  <button
                    key={g || 'clear'}
                    type="button"
                    onClick={() => updateState({ game: g })}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                      state.game === g
                        ? 'bg-[#140E24] text-[#FAF8F5] border-[#140E24]'
                        : 'bg-[#FAF8F5] text-[#554B66] border-[#E6DDF5]'
                    }`}
                  >
                    {g || 'Clear'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={state.game}
                  onChange={(e) => updateState({ game: e.target.value })}
                  placeholder="Current Game"
                  className="px-3 py-2 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] text-sm"
                />
                <input
                  type="text"
                  value={state.title}
                  onChange={(e) => updateState({ title: e.target.value })}
                  placeholder="Session Note / Title"
                  className="px-3 py-2 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] text-sm"
                />
                <input
                  type="text"
                  value={state.tagline}
                  onChange={(e) => updateState({ tagline: e.target.value })}
                  placeholder="Tagline"
                  className="px-3 py-2 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] text-sm"
                />
                <input
                  type="text"
                  value={state.handle}
                  onChange={(e) => updateState({ handle: e.target.value })}
                  placeholder="@uncompiled.om"
                  className="px-3 py-2 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {(['dark', 'light'] as const).map((th) => (
                  <button
                    key={th}
                    type="button"
                    onClick={() => updateState({ theme: th })}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                      state.theme === th ? 'bg-[#140E24] text-white border-[#140E24]' : 'bg-[#FAF8F5] border-[#E6DDF5]'
                    }`}
                  >
                    {th === 'dark' ? 'Dark Aubergine' : 'Warm Alabaster'}
                  </button>
                ))}
                {(['bl', 'br', 'tr'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => updateState({ camPos: pos })}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border uppercase ${
                      state.camPos === pos ? 'bg-[#6D28D9] text-white border-[#6D28D9]' : 'bg-[#FAF8F5] border-[#E6DDF5]'
                    }`}
                  >
                    Cam {pos}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-semibold">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.showCam}
                    onChange={(e) => updateState({ showCam: e.target.checked })}
                    className="accent-[#7C3AED]"
                  />
                  Show Cam
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.showSponsors}
                    onChange={(e) => updateState({ showSponsors: e.target.checked })}
                    className="accent-[#7C3AED]"
                  />
                  Show Sponsors
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.showUptime}
                    onChange={(e) => updateState({ showUptime: e.target.checked })}
                    className="accent-[#7C3AED]"
                  />
                  Uptime Clock
                </label>
                <button
                  type="button"
                  onClick={() => updateState({ uptimeStartedTs: Date.now() })}
                  className="font-mono text-[10px] font-bold uppercase text-[#6D28D9] underline"
                >
                  Reset Clock
                </button>
              </div>
            </section>

            {/* Lower-Third Shoutouts + Status Timer */}
            <section className="bg-white border border-[#E6DDF5] rounded-2xl p-5 flex flex-col gap-4">
              <h2 className="font-extrabold text-base tracking-tight">Lower-Third Shoutouts &amp; Status Timer</h2>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    triggerShoutout('BOOK', 'The Job Search Book', 'By SoWeBuild.in · store.sowebuild.in')
                  }
                  className="px-3.5 py-2 rounded-full bg-[#F3EEFF] border border-[#E6DDF5] text-[#6D28D9] text-xs font-bold"
                >
                  Shoutout: The Job Search Book
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerShoutout('PARTNER', 'Progency Digital Marketing', 'Follow on Instagram @progency.in')
                  }
                  className="px-3.5 py-2 rounded-full bg-[#F3EEFF] border border-[#E6DDF5] text-[#6D28D9] text-xs font-bold"
                >
                  Shoutout: Progency
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerShoutout('NEW CHANNEL', 'TheIndoCult', 'Check out @theindocult on Instagram')
                  }
                  className="px-3.5 py-2 rounded-full bg-[#F3EEFF] border border-[#E6DDF5] text-[#6D28D9] text-xs font-bold"
                >
                  Shoutout: TheIndoCult
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={customShout.headline}
                  onChange={(e) => setCustomShout({ ...customShout, headline: e.target.value })}
                  placeholder="Custom shoutout headline"
                  className="px-3 py-2 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] text-xs sm:col-span-1"
                />
                <input
                  type="text"
                  value={customShout.subline}
                  onChange={(e) => setCustomShout({ ...customShout, subline: e.target.value })}
                  placeholder="Subline / URL"
                  className="px-3 py-2 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    customShout.headline &&
                    triggerShoutout(customShout.badge || 'LIVE', customShout.headline, customShout.subline)
                  }
                  className="px-4 py-2 rounded-xl bg-[#140E24] text-[#FAF8F5] font-mono text-[11px] font-bold uppercase"
                >
                  Show 8s Banner
                </button>
              </div>

              <div className="pt-2 border-t border-[#F0EAF9] flex flex-wrap items-center gap-2">
                {(['starting', 'brb', 'ending'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => updateState({ statusMode: m })}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border uppercase font-mono ${
                      state.statusMode === m ? 'bg-[#140E24] text-white border-[#140E24]' : 'bg-[#FAF8F5] border-[#E6DDF5]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={minsInput}
                  onChange={(e) => setMinsInput(Number(e.target.value) || 5)}
                  className="w-16 px-2.5 py-1.5 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateState({
                      countdownMins: minsInput,
                      countdownTargetTs: Date.now() + minsInput * 60 * 1000,
                    })
                  }
                  className="px-3.5 py-1.5 rounded-full bg-[#6D28D9] text-white font-mono text-[11px] font-bold uppercase"
                >
                  Start Timer
                </button>
                <button
                  type="button"
                  onClick={() => updateState({ countdownTargetTs: null })}
                  className="px-3 py-1.5 rounded-full border border-[#E6DDF5] font-mono text-[11px] font-bold uppercase"
                >
                  Hide
                </button>
              </div>
            </section>

            {/* Kick Chat & Alerts */}
            <section className="bg-white border border-[#E6DDF5] rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-extrabold text-base tracking-tight">Kick Live Chat &amp; Alerts</h2>
                  <p className="text-xs text-[#554B66]">Direct Kick chatroom WebSocket + quiet toast alerts</p>
                </div>
                <span
                  className={`font-mono text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                    kickChat?.connected
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                      : 'bg-[#FAF8F5] border-[#E6DDF5] text-[#8A7FA0]'
                  }`}
                >
                  {kickChat?.connected ? `LIVE #${kickChat.slug}` : 'OFFLINE'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={state.kickSlug}
                  onChange={(e) => setState({ ...state, kickSlug: e.target.value })}
                  placeholder="Kick channel slug (e.g. uncompiled-om)"
                  className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => kickAction('connect')}
                  className="px-4 py-2 rounded-xl bg-[#140E24] text-[#FAF8F5] font-mono text-[11px] font-bold uppercase"
                >
                  Connect Chat
                </button>
                <button
                  type="button"
                  onClick={() => kickAction('test')}
                  className="px-3.5 py-2 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] font-mono text-[11px] font-bold uppercase"
                >
                  Test Msg
                </button>
              </div>

              <div className="pt-2 border-t border-[#F0EAF9] flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => triggerAlert('follow', 'arjun_dev followed', 'Welcome to uncompiled.om')}
                  className="px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E6DDF5] text-xs font-bold"
                >
                  Test Follow
                </button>
                <button
                  type="button"
                  onClick={() => triggerAlert('sub', 'priya_k subscribed', 'Thank you for supporting the stream')}
                  className="px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E6DDF5] text-xs font-bold"
                >
                  Test Sub
                </button>
                <button
                  type="button"
                  onClick={() => triggerAlert('gift', 'rohan gifted 5 subs', 'Generous support')}
                  className="px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E6DDF5] text-xs font-bold"
                >
                  Test Gift
                </button>
                <button
                  type="button"
                  onClick={() => triggerAlert('tip', 'anon tipped ₹500', 'Keep streaming calm sessions')}
                  className="px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E6DDF5] text-xs font-bold"
                >
                  Test Tip
                </button>
              </div>
            </section>
          </div>
        )}

        {tab === 'sponsors' && (
          <section className="bg-white border border-[#E6DDF5] rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base">Sponsors (Non-Clickable Video Cards)</h2>
              <button
                type="button"
                onClick={() =>
                  updateState({
                    sponsors: [
                      ...state.sponsors,
                      {
                        id: `sp-${Date.now()}`,
                        enabled: true,
                        badge: 'PARTNER',
                        name: 'New Partner',
                        detail: 'Short description',
                        handle: '@handle',
                      },
                    ],
                  })
                }
                className="px-4 py-2 rounded-full bg-[#140E24] text-[#FAF8F5] font-mono text-[11px] font-bold uppercase"
              >
                + Add Sponsor
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {state.sponsors.map((s, idx) => (
                <div key={s.id} className="p-4 rounded-xl border border-[#E6DDF5] bg-[#FAF8F5] flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={s.enabled}
                        onChange={(e) => {
                          const next = state.sponsors.map((it, i) =>
                            i === idx ? { ...it, enabled: e.target.checked } : it
                          );
                          updateState({ sponsors: next });
                        }}
                        className="accent-[#7C3AED]"
                      />
                      Active
                    </label>
                    <button
                      type="button"
                      onClick={() => updateState({ sponsors: state.sponsors.filter((_, i) => i !== idx) })}
                      className="text-[10px] font-mono font-bold text-[#DC2626]"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    value={s.name}
                    onChange={(e) => {
                      const next = state.sponsors.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it));
                      updateState({ sponsors: next });
                    }}
                    placeholder="Name"
                    className="px-3 py-1.5 rounded-lg border border-[#E6DDF5] bg-white text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={s.handle}
                    onChange={(e) => {
                      const next = state.sponsors.map((it, i) => (i === idx ? { ...it, handle: e.target.value } : it));
                      updateState({ sponsors: next });
                    }}
                    placeholder="Handle / URL"
                    className="px-3 py-1.5 rounded-lg border border-[#E6DDF5] bg-white text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={s.detail}
                    onChange={(e) => {
                      const next = state.sponsors.map((it, i) => (i === idx ? { ...it, detail: e.target.value } : it));
                      updateState({ sponsors: next });
                    }}
                    placeholder="Description"
                    className="px-3 py-1.5 rounded-lg border border-[#E6DDF5] bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'social' && (
          <section className="bg-white border border-[#E6DDF5] rounded-2xl p-5 flex flex-col gap-4">
            <div>
              <h2 className="font-extrabold text-base">VOD Thumbnail &amp; Going Live Story Exporter</h2>
              <p className="text-xs text-[#554B66]">
                Uses your active Game ({state.game || 'Live Session'}) and Title ({state.title}).
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => downloadPromoPng('vod')}
                className="px-5 py-2.5 rounded-full bg-[#140E24] text-[#FAF8F5] font-mono text-xs font-bold uppercase"
              >
                Download VOD Thumbnail (1280x720)
              </button>
              <button
                type="button"
                onClick={() => downloadPromoPng('story')}
                className="px-5 py-2.5 rounded-full bg-[#6D28D9] text-white font-mono text-xs font-bold uppercase"
              >
                Download Going Live Story (1080x1920)
              </button>
            </div>
          </section>
        )}

        {tab === 'urls' && (
          <section className="bg-white border border-[#E6DDF5] rounded-2xl p-5 flex flex-col gap-3">
            <h2 className="font-extrabold text-base">OBS Browser Source URLs (Set 1920x1080, 60 FPS)</h2>
            {[
              ['Gameplay + Cam', `${origin}/overlay/gameplay`],
              ['Just Chatting', `${origin}/overlay/chatting`],
              ['Starting / BRB / Ending', `${origin}/overlay/status`],
              ['Live Kick Chat (504x702)', `${origin}/overlay/chat`],
              ['Quiet Stream Alerts', `${origin}/overlay/alerts`],
              ['Webhook Endpoint (POST)', `${origin}/api/kick/webhook`],
            ].map(([name, url]) => (
              <div key={name} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF8F5] border border-[#E6DDF5]">
                <div>
                  <div className="text-xs font-bold">{name}</div>
                  <div className="font-mono text-[11px] text-[#554B66]">{url}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(url);
                    notify('COPIED');
                  }}
                  className="px-3 py-1.5 rounded-full bg-white border border-[#E6DDF5] font-mono text-[10px] font-bold uppercase"
                >
                  Copy
                </button>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
