import { addLiveClient } from "@/lib/live/bus";

export const instant = false;

export async function GET(request: Request) {
  let cleanup: (() => void) | undefined;
  let interval: ReturnType<typeof setInterval> | undefined;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      cleanup = addLiveClient(controller);

      interval = setInterval(() => {
        try {
          controller.enqueue(new TextEncoder().encode(`: ping\n\n`));
        } catch {}
      }, 25000);

      request.signal.addEventListener("abort", () => {
        if (interval) clearInterval(interval);
        cleanup?.();
        try {
          controller.close();
        } catch {}
      });
    },
    cancel() {
      if (interval) clearInterval(interval);
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}