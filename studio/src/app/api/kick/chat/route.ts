import { NextResponse } from 'next/server';
import { kickChatBridge } from '@/lib/kick-chat';
import { studioStore } from '@/lib/stream-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(kickChatBridge.getStatus());
}

export async function POST(req: Request) {
  const body = (await req.json()) as {
    action?: 'connect' | 'disconnect' | 'test';
    slug?: string;
    username?: string;
    text?: string;
    badge?: string;
  };

  if (body.action === 'disconnect') {
    kickChatBridge.disconnect();
    return NextResponse.json(kickChatBridge.getStatus());
  }

  if (body.action === 'test') {
    const msg = studioStore.pushChat({
      username: body.username || 'viewer_om',
      text: body.text || 'Clean stream setup. Loving the vibe.',
      badge: body.badge || 'SUB',
      color: '#A78BFA',
    });
    return NextResponse.json({ ok: true, message: msg });
  }

  const slug = body.slug || studioStore.getState().kickSlug || 'uncompiled-om';
  studioStore.updateState({ kickSlug: slug });
  const status = await kickChatBridge.connect(slug);
  return NextResponse.json(status);
}
