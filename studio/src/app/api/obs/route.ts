import { NextResponse } from 'next/server';
import { obsClient } from '@/lib/obs-client';
import { studioStore } from '@/lib/stream-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = await obsClient.getStatus();
  return NextResponse.json(status);
}

export async function POST(req: Request) {
  const body = (await req.json()) as {
    action?: 'connect' | 'scene' | 'toggleMic' | 'toggleStream' | 'toggleRecord';
    url?: string;
    password?: string;
    sceneName?: string;
  };

  try {
    if (body.action === 'connect') {
      const url = body.url || studioStore.getState().obsWsUrl;
      const password = body.password ?? studioStore.getState().obsWsPassword;
      studioStore.updateState({ obsWsUrl: url, obsWsPassword: password });
      const status = await obsClient.connect(url, password);
      return NextResponse.json(status);
    }
    if (body.action === 'scene' && body.sceneName) {
      return NextResponse.json(await obsClient.setScene(body.sceneName));
    }
    if (body.action === 'toggleMic') {
      return NextResponse.json(await obsClient.toggleMic());
    }
    if (body.action === 'toggleStream') {
      return NextResponse.json(await obsClient.toggleStream());
    }
    if (body.action === 'toggleRecord') {
      return NextResponse.json(await obsClient.toggleRecord());
    }
    return NextResponse.json({ error: 'Unknown OBS action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'OBS request failed' },
      { status: 500 }
    );
  }
}
