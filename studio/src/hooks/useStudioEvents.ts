'use client';

import { useEffect, useState } from 'react';
import type {
  ChatMessage,
  LowerThirdShoutout,
  StreamAlert,
  StudioState,
} from '@/lib/stream-store';

export function useStudioEvents() {
  const [state, setState] = useState<StudioState | null>(null);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [activeAlert, setActiveAlert] = useState<StreamAlert | null>(null);
  const [activeShoutout, setActiveShoutout] = useState<LowerThirdShoutout | null>(null);

  useEffect(() => {
    const es = new EventSource('/api/events');

    es.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data) as { type: string; payload: unknown };
        if (msg.type === 'state') {
          setState(msg.payload as StudioState);
        } else if (msg.type === 'chat-history') {
          setChat(msg.payload as ChatMessage[]);
        } else if (msg.type === 'chat') {
          setChat((prev) => [...prev.slice(-24), msg.payload as ChatMessage]);
        } else if (msg.type === 'alert') {
          const item = msg.payload as StreamAlert;
          setActiveAlert(item);
          setTimeout(() => {
            setActiveAlert((curr) => (curr?.id === item.id ? null : curr));
          }, 5500);
        } else if (msg.type === 'shoutout') {
          const sh = msg.payload as LowerThirdShoutout;
          setActiveShoutout(sh);
          setTimeout(() => {
            setActiveShoutout((curr) => (curr?.id === sh.id ? null : curr));
          }, (sh.durationSec || 8) * 1000);
        }
      } catch {
        // Ignore malformed SSE
      }
    };

    return () => es.close();
  }, []);

  return { state, chat, activeAlert, activeShoutout };
}
