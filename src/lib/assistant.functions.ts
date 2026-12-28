import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ question: z.string().trim().min(2).max(1000) }).parse(input))
  .handler(async ({ data }) => {
    const { answerQuestion } = await import("@/lib/assistant.server");
    return answerQuestion(data.question);
  });

export const submitFeedback = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z.object({ questionId: z.string().min(1).max(100), rating: z.enum(["up", "down"]) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { saveFeedback } = await import("@/lib/assistant.server");
    const saved = await saveFeedback(data.questionId, data.rating);
    if (!saved) throw new Error("Не удалось сохранить оценку");
    return { ok: true as const };
  });

export const getQuestionRatings = createServerFn({ method: "GET" }).handler(async () => {
  const { listQuestionRatings } = await import("@/lib/assistant.server");
  return listQuestionRatings();
});
