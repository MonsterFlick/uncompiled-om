import WebSocket from 'ws';
import { studioStore } from './stream-store';

const KICK_PUSHER_WS =
  'wss://ws-us2.pusher.com/app/32cbd69e4b950bf97679?protocol=7&client=js&version=8.4.0-rc2&flash=false';

export interface KickChatStatus {
  connected: boolean;
  slug: string | null;
  chatroomId: number | null;
  error?: string;
}

class KickChatBridge {
  private ws: WebSocket | null = null;
  private slug: string | null = null;
  private chatroomId: number | null = null;
  private connected = false;
  private lastError: string | undefined;
  private pingTimer: NodeJS.Timeout | null = null;

  public getStatus(): KickChatStatus {
    return {
      connected: this.connected,
      slug: this.slug,
      chatroomId: this.chatroomId,
      error: this.lastError,
    };
  }

  public disconnect() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = null;
    if (this.ws) {
      try {
        this.ws.close();
      } catch {}
      this.ws = null;
    }
    this.connected = false;
    this.lastError = undefined;
  }

  public async connect(slug: string): Promise<KickChatStatus> {
    const cleanSlug = slug.trim().toLowerCase();
    if (!cleanSlug) throw new Error('Channel slug is required');

    this.disconnect();
    this.slug = cleanSlug;

    try {
      const res = await fetch(`https://kick.com/api/v2/channels/${encodeURIComponent(cleanSlug)}`, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });
      if (!res.ok) {
        throw new Error(`Kick channel lookup returned HTTP ${res.status}`);
      }
      const data = (await res.json()) as { chatroom?: { id?: number } };
      const roomId = data?.chatroom?.id;
      if (!roomId) {
        throw new Error('Could not find Kick chatroom ID for channel');
      }
      this.chatroomId = roomId;
      this.openPusher(roomId);
      return this.getStatus();
    } catch (err) {
      this.connected = false;
      this.lastError = err instanceof Error ? err.message : 'Failed to connect to Kick chat';
      return this.getStatus();
    }
  }

  private openPusher(roomId: number) {
    const ws = new WebSocket(KICK_PUSHER_WS);
    this.ws = ws;

    ws.on('open', () => {
      this.connected = true;
      this.lastError = undefined;
      ws.send(
        JSON.stringify({
          event: 'pusher:subscribe',
          data: { auth: '', channel: `chatrooms.${roomId}.v2` },
        })
      );
      this.pingTimer = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ event: 'pusher:ping', data: {} }));
        }
      }, 30000);
    });

    ws.on('message', (raw) => {
      try {
        const frame = JSON.parse(raw.toString()) as { event?: string; data?: string };
        if (frame.event === 'App\\Events\\ChatMessageEvent' && frame.data) {
          const payload = JSON.parse(frame.data) as {
            content?: string;
            sender?: {
              username?: string;
              identity?: { color?: string; badges?: Array<{ type?: string; text?: string }> };
            };
          };
          const username = payload?.sender?.username || 'viewer';
          const text = payload?.content || '';
          const firstBadge = payload?.sender?.identity?.badges?.[0];
          const badge = firstBadge?.text || firstBadge?.type;
          if (text.trim()) {
            studioStore.pushChat({
              username,
              text,
              badge: badge ? String(badge).toUpperCase() : undefined,
              color: payload?.sender?.identity?.color || '#A78BFA',
            });
          }
        }
      } catch {
        // Ignore malformed Pusher frame
      }
    });

    ws.on('error', (err) => {
      this.lastError = err.message;
      this.connected = false;
    });

    ws.on('close', () => {
      this.connected = false;
      if (this.pingTimer) clearInterval(this.pingTimer);
    });
  }
}

const g = globalThis as typeof globalThis & { __uomKickChat?: KickChatBridge };
export const kickChatBridge = g.__uomKickChat ?? new KickChatBridge();
g.__uomKickChat = kickChatBridge;
