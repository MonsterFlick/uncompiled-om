/**
 * uncompiled.om — Live Stream State Store & Real-Time OBS Sync
 * Works seamlessly in OBS Custom Browser Docks + Browser Sources via localStorage + BroadcastChannel,
 * with URL query parameter overrides (?theme=light|dark, ?title=..., ?game=..., ?cam=bl|br|tr, ?mode=starting|brb|ending, ?mins=5).
 */

(function () {
  const STORAGE_KEY = 'uom_stream_state_v1';
  const CHANNEL_NAME = 'uom-stream-state';

  const DEFAULT_SPONSORS = [
    {
      id: 'sowebuild',
      enabled: true,
      badge: 'PARTNER',
      name: 'SoWeBuild.in',
      detail: 'Web, Apps & Custom Software · The Job Search Book',
      handle: 'store.sowebuild.in',
    },
    {
      id: 'progency',
      enabled: true,
      badge: 'PARTNER',
      name: 'Progency',
      detail: 'Digital Marketing Agency',
      handle: 'IG @progency.in',
    },
    {
      id: 'theindocult',
      enabled: true,
      badge: 'CHANNEL',
      name: 'TheIndoCult',
      detail: 'New Channel · Follow on Instagram',
      handle: 'IG @theindocult',
    },
  ];

  const DEFAULT_STATE = {
    theme: 'dark',           // 'dark' | 'light'
    game: 'Hollow Knight',   // Current game / activity
    title: 'Late Night Session',
    tagline: 'Live. Unedited. Real time.',
    handle: '@uncompiled.om',
    camPos: 'bl',            // 'bl' | 'br' | 'tr'
    showCam: true,
    showSponsors: true,
    sponsorIntervalSec: 8,
    statusMode: 'starting',  // 'starting' | 'brb' | 'ending'
    statusSubtitle: '',      // Optional custom line 2 override
    countdownMins: 5,
    countdownTargetTs: null, // Epoch ms when active countdown ends
    sponsors: DEFAULT_SPONSORS,
  };

  function safeParse(raw) {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  function loadStoredState() {
    let stored = null;
    try {
      stored = safeParse(localStorage.getItem(STORAGE_KEY));
    } catch {
      stored = null;
    }
    const merged = {
      ...DEFAULT_STATE,
      ...(stored || {}),
      sponsors: Array.isArray(stored?.sponsors) && stored.sponsors.length > 0
        ? stored.sponsors
        : DEFAULT_SPONSORS.map((s) => ({ ...s })),
    };
    return merged;
  }

  function applyQueryOverrides(state) {
    const params = new URLSearchParams(window.location.search);
    const next = { ...state };
    const t = params.get('theme');
    if (t === 'light' || t === 'dark') next.theme = t;
    if (params.get('game')) next.game = params.get('game');
    if (params.get('title')) next.title = params.get('title');
    if (params.get('tagline')) next.tagline = params.get('tagline');
    if (params.get('handle')) next.handle = params.get('handle');
    const c = params.get('cam');
    if (c === 'bl' || c === 'br' || c === 'tr') next.camPos = c;
    const m = params.get('mode');
    if (m === 'starting' || m === 'brb' || m === 'ending') next.statusMode = m;
    if (params.get('mins')) {
      const mins = parseFloat(params.get('mins'));
      if (!Number.isNaN(mins) && mins > 0) {
        next.countdownMins = mins;
        next.countdownTargetTs = Date.now() + Math.round(mins * 60 * 1000);
      }
    }
    return next;
  }

  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

  function saveState(partial) {
    const current = loadStoredState();
    const updated = { ...current, ...partial };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
    if (bc) {
      try { bc.postMessage({ type: 'state-update', state: updated }); } catch {}
    }
    return updated;
  }

  function subscribeState(callback) {
    const emit = () => callback(applyQueryOverrides(loadStoredState()));
    emit();

    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) emit();
    });

    if (bc) {
      bc.addEventListener('message', (e) => {
        if (e.data && e.data.type === 'state-update') emit();
      });
    }
  }

  window.UOMStreamState = {
    DEFAULT_STATE,
    DEFAULT_SPONSORS,
    load: () => applyQueryOverrides(loadStoredState()),
    loadRaw: loadStoredState,
    save: saveState,
    reset: () => saveState({ ...DEFAULT_STATE, sponsors: DEFAULT_SPONSORS.map((s) => ({ ...s })) }),
    subscribe: subscribeState,
  };
})();
