import { studioStore } from '@/lib/stream-store';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const send = (data: unknown) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        } catch {
          // Stream closed
        }
      };

      // Initial snapshot
      send({ type: 'state', payload: studioStore.getState() });
      const recent = studioStore.getRecentChat();
      if (recent.length > 0) {
        send({ type: 'chat-history', payload: recent });
      }

      const onEvent = (evt: unknown) => send(evt);
      studioStore.emitter.on('event', onEvent);

      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': ping\n\n'));
        } catch {
          clearInterval(keepAlive);
        }
      }, 20000);

      req.signal.addEventListener('abort', () => {
        clearInterval(keepAlive);
        studioStore.emitter.off('event', onEvent);
        try {
          controller.close();
        } catch {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
