import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        const { ensureWorker, workerStatus } = await import("@/lib/gods/desk.server");
        ensureWorker();
        return Response.json({ ok: true, ...workerStatus() });
      },
    },
  },
});
