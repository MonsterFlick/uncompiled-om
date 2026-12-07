import { NextResponse } from 'next/server';
import { getLanUrls, studioStore } from '@/lib/stream-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    state: studioStore.getState(),
    lanUrls: getLanUrls(3456),
  });
}

export async function POST(req: Request) {
  const body = await req.json();
  if (body?.reset === true) {
    return NextResponse.json({ state: studioStore.resetState() });
  }
  const updated = studioStore.updateState(body || {});
  return NextResponse.json({ state: updated });
}
