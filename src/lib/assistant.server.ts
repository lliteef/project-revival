import { createPublicCloudClient } from "@/lib/cloud-public.server";
import { findBestQuestion } from "@/lib/question-search";
import { QUESTIONS } from "@/lib/questions";
import type { AssistantResponse, KnowledgeContext, QuestionRating } from "@/lib/assistant.types";

const SYSTEM_PROMPT = `Ты — Политех-Гид.
ТВОЯ ЗАДАЧА: Отвечать на вопросы, используя ИСКЛЮЧИТЕЛЬНО информацию из блока "КОНТЕКСТ".
ЗАПРЕЩЕНО использовать знания из интернета или додумывать.
Если в контексте нет ответа, ответь: "К сожалению, в официальных документах Политеха я не нашел ответа. Обратитесь в деканат."
ФОРМАТ: Кратко (до 4 предложений), без звездочек.`;

interface KnowledgeRow {
  document_name: string;
  content: string;
  score: number;
}

interface OpenRouterResponse {
  choices?: Array<{ message?: { content?: string | null } }>;
}

async function searchKnowledge(question: string): Promise<KnowledgeContext[]> {
  const client = createPublicCloudClient();
  const { data, error } = await client.rpc("search_knowledge", {
    user_query: question,
    result_limit: 3,
  });
  if (error) {
    console.error("Knowledge search failed", error.message);
    return [];
  }

  return ((data ?? []) as KnowledgeRow[]).map((row) => ({
    documentName: row.document_name,
    content: row.content,
    score: Number(row.score ?? 0),
  }));
}

async function askOpenRouter(question: string, context: string): Promise<string | null> {
  const apiKey = process.env["OPENROUTER_API_KEY"]?.trim();
  if (!apiKey) return null;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openrouter/free",
        max_tokens: 2500,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `Используй ТОЛЬКО следующий контекст из документов, чтобы ответить на вопрос.\nЕсли ответа в контексте нет, так и напиши: "В документах информации нет".\n\nКОНТЕКСТ:\n${context}\n\nВОПРОС: ${question}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      console.error("OpenRouter request failed", response.status);
      return null;
    }

    const payload = (await response.json()) as OpenRouterResponse;
    const content = payload.choices?.[0]?.message?.content;
    return content ? content.replace(/\*\*/g, "").replace(/\*/g, "").trim() : null;
  } catch (error) {
    console.error("OpenRouter request failed", error instanceof Error ? error.message : "unknown error");
    return null;
  }
}

export async function answerQuestion(question: string): Promise<AssistantResponse> {
  const match = findBestQuestion(question);
  if (match) {
    return {
      kind: "curated",
      answer: match.question.answer,
      questionId: match.id,
      source: match.question.source,
    };
  }

  const contexts = await searchKnowledge(question);
  if (contexts.length === 0) {
    return {
      kind: "not_found",
      answer: "К сожалению, в официальных документах Политеха я не нашёл ответа. Обратитесь в деканат.",
    };
  }

  const context = contexts.map((item) => item.content).join("\n\n");
  const aiAnswer = await askOpenRouter(question, context);
  if (aiAnswer) {
    return {
      kind: "ai",
      answer: aiAnswer,
      source: "Официальные документы Мосполитеха",
      contexts,
    };
  }

  return {
    kind: "documents",
    answer: "Я нашёл подходящие фрагменты официальных документов. Ознакомьтесь с ними ниже.",
    source: "Официальные документы Мосполитеха",
    contexts,
  };
}

export async function saveFeedback(questionId: string, rating: "up" | "down") {
  if (!QUESTIONS[questionId]) return false;
  const client = createPublicCloudClient();
  const { error } = await client.from("feedback").insert({
    question_id: questionId,
    rating,
    source: "web",
  });
  if (error) {
    console.error("Feedback save failed", error.message);
    return false;
  }
  return true;
}

export async function listQuestionRatings(): Promise<QuestionRating[]> {
  const client = createPublicCloudClient();
  const { data, error } = await client.rpc("get_question_ratings");
  if (error) {
    console.error("Ratings read failed", error.message);
    return [];
  }

  return ((data ?? []) as Array<{ question_id: string; up_count: number; down_count: number }>).map((row) => ({
    questionId: row.question_id,
    upCount: Number(row.up_count ?? 0),
    downCount: Number(row.down_count ?? 0),
  }));
}
