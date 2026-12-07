import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';

export interface SponsorItem {
  id: string;
  enabled: boolean;
  badge: string;
  name: string;
  detail: string;
  handle: string;
}

export interface ChatMessage {
  id: string;
  username: string;
  text: string;
  badge?: string;
  color?: string;
  timestamp: number;
}

export interface StreamAlert {
  id: string;
  type: 'follow' | 'sub' | 'gift' | 'tip';
  title: string;
  subtitle: string;
  timestamp: number;
}

export interface LowerThirdShoutout {
  id: string;
  badge: string;
  headline: string;
  subline: string;
  durationSec: number;
  timestamp: number;
}

export interface StudioState {
  theme: 'dark' | 'light';
  game: string;
  title: string;
  tagline: string;
  handle: string;
  kickSlug: string;
  camPos: 'bl' | 'br' | 'tr';
  showCam: boolean;
  showSponsors: boolean;
  showUptime: boolean;
  uptimeStartedTs: number | null;
  sponsorIntervalSec: number;
  statusMode: 'starting' | 'brb' | 'ending';
  statusSubtitle: string;
  countdownMins: number;
  countdownTargetTs: number | null;
  chatFadeSec: number;
  obsWsUrl: string;
  obsWsPassword: string;
  sponsors: SponsorItem[];
}

const DEFAULT_SPONSORS: SponsorItem[] = [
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

export const DEFAULT_STUDIO_STATE: StudioState = {
  theme: 'dark',
  game: 'Hollow Knight',
  title: 'Late Night Session',
  tagline: 'Live. Unedited. Real time.',
  handle: '@uncompiled.om',
  kickSlug: 'uncompiled-om',
  camPos: 'bl',
  showCam: true,
  showSponsors: true,
  showUptime: true,
  uptimeStartedTs: Date.now(),
  sponsorIntervalSec: 8,
  statusMode: 'starting',
  statusSubtitle: '',
  countdownMins: 5,
  countdownTargetTs: null,
  chatFadeSec: 0,
  obsWsUrl: 'ws://127.0.0.1:4455',
  obsWsPassword: '',
  sponsors: DEFAULT_SPONSORS,
};

const STATE_FILE = path.join(process.cwd(), '.studio-state.json');

class StudioStore {
  public emitter = new EventEmitter();
  private state: StudioState;
  private recentChat: ChatMessage[] = [];

  constructor() {
    this.emitter.setMaxListeners(100);
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): StudioState {
    try {
      if (fs.existsSync(STATE_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
        return {
          ...DEFAULT_STUDIO_STATE,
          ...parsed,
          sponsors:
            Array.isArray(parsed?.sponsors) && parsed.sponsors.length > 0
              ? parsed.sponsors
              : DEFAULT_SPONSORS,
        };
      }
    } catch {
      // Fallback to defaults
    }
    return { ...DEFAULT_STUDIO_STATE };
  }

  private saveToDisk() {
    try {
      fs.writeFileSync(STATE_FILE, JSON.stringify(this.state, null, 2), 'utf8');
    } catch {
      // Ignore write failure
    }
  }

  public getState(): StudioState {
    return this.state;
  }

  public updateState(partial: Partial<StudioState>): StudioState {
    this.state = {
      ...this.state,
      ...partial,
      sponsors: Array.isArray(partial.sponsors) ? partial.sponsors : this.state.sponsors,
    };
    this.saveToDisk();
    this.emitter.emit('event', { type: 'state', payload: this.state });
    return this.state;
  }

  public resetState(): StudioState {
    this.state = {
      ...DEFAULT_STUDIO_STATE,
      uptimeStartedTs: Date.now(),
      sponsors: DEFAULT_SPONSORS.map((s) => ({ ...s })),
    };
    this.saveToDisk();
    this.emitter.emit('event', { type: 'state', payload: this.state });
    return this.state;
  }

  public pushAlert(alert: Omit<StreamAlert, 'id' | 'timestamp'>): StreamAlert {
    const item: StreamAlert = {
      ...alert,
      id: `al-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    this.emitter.emit('event', { type: 'alert', payload: item });
    return item;
  }

  public pushShoutout(shoutout: Omit<LowerThirdShoutout, 'id' | 'timestamp'>): LowerThirdShoutout {
    const item: LowerThirdShoutout = {
      ...shoutout,
      id: `sh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    this.emitter.emit('event', { type: 'shoutout', payload: item });
    return item;
  }

  public pushChat(msg: Omit<ChatMessage, 'id' | 'timestamp'>): ChatMessage {
    const item: ChatMessage = {
      ...msg,
      id: `ch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    this.recentChat = [...this.recentChat.slice(-24), item];
    this.emitter.emit('event', { type: 'chat', payload: item });
    return item;
  }

  public getRecentChat(): ChatMessage[] {
    return this.recentChat;
  }
}

const g = globalThis as typeof globalThis & { __uomStudioStore?: StudioStore };
export const studioStore = g.__uomStudioStore ?? new StudioStore();
g.__uomStudioStore = studioStore;

export function getLanUrls(port = 3456): string[] {
  const nets = os.networkInterfaces();
  const urls: string[] = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push(`http://${net.address}:${port}/dashboard`);
      }
    }
  }
  return urls;
}
