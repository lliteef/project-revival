import { createFileRoute } from "@tanstack/react-router";
import { telegramUpdateSchema } from "@/lib/telegram.schema";

export const Route = createFileRoute("/api/public/telegram")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expectedSecret = process.env["TELEGRAM_WEBHOOK_SECRET"];
        const providedSecret = request.headers.get("x-telegram-bot-api-secret-token");
        if (!expectedSecret) return Response.json({ ok: false }, { status: 503 });
        if (!providedSecret || providedSecret !== expectedSecret) {
          return Response.json({ ok: false }, { status: 401 });
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false }, { status: 400 });
        }
        const parsed = telegramUpdateSchema.safeParse(body);
        if (!parsed.success) return Response.json({ ok: false }, { status: 400 });

        try {
          const { handleTelegramUpdate } = await import("@/lib/telegram.server");
          await handleTelegramUpdate(parsed.data);
          return Response.json({ ok: true });
        } catch (error) {
          console.error("Telegram webhook failed", error instanceof Error ? error.message : "unknown error");
          return Response.json({ ok: false }, { status: 500 });
        }
      },
    },
  },
});
