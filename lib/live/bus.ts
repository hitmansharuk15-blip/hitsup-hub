type Controller = ReadableStreamDefaultController<Uint8Array>;

const g = globalThis as unknown as { __hitsupLiveClients?: Set<Controller> };
const clients = (g.__hitsupLiveClients ??= new Set<Controller>());
const encoder = new TextEncoder();

export function addLiveClient(controller: Controller) {
  clients.add(controller);
  try {
    controller.enqueue(encoder.encode(`data: connected\n\n`));
  } catch {}

  return () => {
    clients.delete(controller);
  };
}

export function broadcastUpdate() {
  // Send exact "update" event; timestamp included in comment only
  const payload = `data: update\n\n`;
  const bytes = encoder.encode(payload);

  for (const c of Array.from(clients)) {
    try {
      c.enqueue(bytes);
    } catch {
      clients.delete(c);
    }
  }
}