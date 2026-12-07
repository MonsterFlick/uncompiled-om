import { NextResponse } from 'next/server';
import { studioStore } from '@/lib/stream-store';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const body = (await req.json()) as {
    kind?: 'alert' | 'shoutout';
    type?: 'follow' | 'sub' | 'gift' | 'tip';
    title?: string;
    subtitle?: string;
    badge?: string;
    headline?: string;
    subline?: string;
    durationSec?: number;
  };

  if (body.kind === 'shoutout') {
    const item = studioStore.pushShoutout({
      badge: body.badge || 'FEATURED',
      headline: body.headline || 'The Job Search Book',
      subline: body.subline || 'Available at store.sowebuild.in',
      durationSec: body.durationSec || 8,
    });
    return NextResponse.json({ ok: true, shoutout: item });
  }

  const item = studioStore.pushAlert({
    type: body.type || 'follow',
    title: body.title || 'New Follower',
    subtitle: body.subtitle || 'Welcome to uncompiled.om',
  });
  return NextResponse.json({ ok: true, alert: item });
}
