import { NextResponse } from 'next/server';
import { studioStore } from '@/lib/stream-store';

export const dynamic = 'force-dynamic';

/**
 * Webhook receiver for Kick / BotRix / Kicklet follow, sub, gift & tip events.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    event?: string;
    type?: 'follow' | 'sub' | 'gift' | 'tip';
    username?: string;
    amount?: string | number;
    message?: string;
  };

  const rawType = (body.type || body.event || 'follow').toLowerCase();
  const user = body.username || 'Someone';

  let type: 'follow' | 'sub' | 'gift' | 'tip' = 'follow';
  let title = `${user} followed`;
  let subtitle = 'Welcome to uncompiled.om';

  if (rawType.includes('gift')) {
    type = 'gift';
    title = `${user} gifted ${body.amount || 1} sub(s)`;
    subtitle = body.message || 'Supporting the stream';
  } else if (rawType.includes('sub')) {
    type = 'sub';
    title = `${user} subscribed`;
    subtitle = body.message || 'Thank you for the support';
  } else if (rawType.includes('tip') || rawType.includes('donat')) {
    type = 'tip';
    title = `${user} tipped ${body.amount || ''}`.trim();
    subtitle = body.message || 'Appreciated';
  }

  const alert = studioStore.pushAlert({ type, title, subtitle });
  return NextResponse.json({ ok: true, alert });
}
