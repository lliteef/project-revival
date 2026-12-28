import { afterEach, describe, expect, it, vi } from "vitest";
import { handleTelegramUpdate } from "@/lib/telegram.server";

const calls: Array<{ input: unknown; init?: RequestInit | undefined }> = [];

afterEach(() => {
  calls.length = 0;
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function mockTelegram() {
  vi.stubEnv("BOT_TOKEN", "test-bot-token");
  vi.stubGlobal("fetch", async (input: unknown, init?: RequestInit) => {
    calls.push({ input, init });
    return new Response(JSON.stringify({ ok: true, result: { message_id: 10 } }), { status: 200 });
  });
}

describe("Telegram commands", () => {
  it("keeps the original start greeting and reply keyboard", async () => {
    mockTelegram();
    await handleTelegramUpdate({
      update_id: 1,
      message: { message_id: 1, from: { id: 42, first_name: "Анна" }, chat: { id: 42 }, text: "/start" },
    });
    expect(calls).toHaveLength(1);
    const payload = JSON.parse(String(calls[0]?.init?.body)) as { text: string; reply_markup: { keyboard: unknown[] } };
    expect(payload.text).toContain("Привет, Анна!");
    expect(payload.reply_markup.keyboard).toHaveLength(4);
  });

  it("does not run administrator statistics for a non-admin", async () => {
    mockTelegram();
    await handleTelegramUpdate({
      update_id: 2,
      message: { message_id: 2, from: { id: 42 }, chat: { id: 42 }, text: "/stats" },
    });
    const payload = JSON.parse(String(calls[0]?.init?.body)) as { text: string };
    expect(payload.text).toBe("У вас нет прав для этой команды.");
    expect(calls).toHaveLength(1);
  });
});
