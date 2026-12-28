import { buildFeedbackWorkbook } from "@/lib/feedback-export";
import { answerQuestion, listQuestionRatings } from "@/lib/assistant.server";
import { CATEGORY_ORDER, QUESTIONS, getQuestionsByCategory } from "@/lib/questions";
import type { TelegramCallback, TelegramMessage, TelegramUpdate } from "@/lib/telegram.schema";

const ADMIN_IDS = new Set([876899591]);
const HELP_TEXT = "Я умею отвечать двумя способами:\n\n1️⃣ Нажми на кнопку с нужной категорией, чтобы найти готовый ответ.\n2️⃣ Или просто напиши свой вопрос текстом, и я постараюсь ответить с помощью нейросети!";
const MENU_TO_CATEGORY: Record<string, string> = {
  "📚 Учеба, расписание": "Учеба, расписание",
  "📝 Сессии и перевод": "Сессии и перевод",
  "💼 ПД и ДПО": "ПД и ДПО",
  "🗺 Корпуса и навигация": "Корпуса и навигация",
  "💰 Стипендии и справки": "Стипендии и справки",
  "🏃 Физкультура и спорт": "Физкультура и спорт",
  "🎉 Внеучебка": "Внеучебка",
};

async function telegramApi(method: string, payload: Record<string, unknown>) {
  const token = process.env["BOT_TOKEN"];
  if (!token) throw new Error("BOT_TOKEN is not configured");
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    console.error("Telegram API request failed", method, response.status);
    throw new Error("Telegram API request failed");
  }
  return (await response.json()) as { result?: { message_id?: number } };
}

async function sendMessage(
  chatId: number,
  text: string,
  replyMarkup?: Record<string, unknown>,
  html = true,
) {
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
  };
  if (html) payload["parse_mode"] = "HTML";
  if (replyMarkup) payload["reply_markup"] = replyMarkup;
  const result = await telegramApi("sendMessage", payload);
  return result.result?.message_id;
}

async function editMessageText(message: TelegramMessage, text: string, replyMarkup: Record<string, unknown>) {
  await telegramApi("editMessageText", {
    chat_id: message.chat.id,
    message_id: message.message_id,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    reply_markup: replyMarkup,
  });
}

function mainMenu() {
  return {
    keyboard: [
      [{ text: "📚 Учеба, расписание" }, { text: "📝 Сессии и перевод" }],
      [{ text: "💼 ПД и ДПО" }, { text: "🗺 Корпуса и навигация" }],
      [{ text: "💰 Стипендии и справки" }, { text: "🏃 Физкультура и спорт" }],
      [{ text: "🎉 Внеучебка" }, { text: "🆘 Помощь" }],
    ],
    resize_keyboard: true,
  };
}

function categoryMenu(category: string) {
  return {
    inline_keyboard: getQuestionsByCategory(category).map(([id, item]) => [
      {
        text: item.question.length < 40 ? item.question : `${item.question.slice(0, 37)}...`,
        callback_data: `q_${id}`,
      },
    ]),
  };
}

function answerMenu(category: string, questionId: string) {
  return {
    inline_keyboard: [
      [
        { text: "👍 Помогло", callback_data: `rate_up_${questionId}` },
        { text: "👎 Не помогло", callback_data: `rate_down_${questionId}` },
      ],
      [{ text: "⬅️ Назад к вопросам", callback_data: `back_${category}` }],
    ],
  };
}

async function ratingsFor(questionId: string) {
  const ratings = await listQuestionRatings();
  return ratings.find((item) => item.questionId === questionId) ?? { upCount: 0, downCount: 0 };
}

function curatedText(questionId: string, upCount = 0, downCount = 0) {
  const question = QUESTIONS[questionId];
  if (!question) return "Вопрос не найден.";
  let text = `📖 <b>${question.question}</b>\n\n${question.answer}\n\n<i>Источник: ${question.source}</i>`;
  if (upCount + downCount > 0) {
    text += `\n\n📊 <i>Оценка пользователей: 👍 ${upCount}  |  👎 ${downCount}</i>`;
    if (downCount >= 3 && downCount > upCount) {
      text += "\n⚠️ <i>Внимание: студенты часто отмечают этот ответ как неточный.</i>";
    }
  }
  return text;
}

async function showAnswer(callback: TelegramCallback, questionId: string) {
  const message = callback.message;
  const question = QUESTIONS[questionId];
  if (!message || !question) {
    await telegramApi("answerCallbackQuery", { callback_query_id: callback.id, text: "Вопрос не найден." });
    return;
  }
  const ratings = await ratingsFor(questionId);
  await editMessageText(message, curatedText(questionId, ratings.upCount, ratings.downCount), answerMenu(question.category, questionId));
  await telegramApi("answerCallbackQuery", { callback_query_id: callback.id });
}

async function handleRating(callback: TelegramCallback, data: string) {
  const parts = data.split("_");
  const rating = parts[1];
  const questionId = parts.slice(2).join("_");
  const question = QUESTIONS[questionId];
  if ((rating !== "up" && rating !== "down") || !question) {
    await telegramApi("answerCallbackQuery", {
      callback_query_id: callback.id,
      text: "Этот вопрос устарел. Вызовите меню заново: /start",
      show_alert: true,
    });
    return;
  }

  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("feedback").insert({
      question_id: questionId,
      rating,
      source: "telegram",
      telegram_user_id: String(callback.from.id),
    });
    if (error) throw new Error(error.message);

    await telegramApi("answerCallbackQuery", {
      callback_query_id: callback.id,
      text: rating === "up" ? "Спасибо за оценку! Рад, что помог 😊" : "Спасибо за фидбек! Мы поработаем над этим 🛠",
    });
    if (callback.message) {
      await telegramApi("editMessageReplyMarkup", {
        chat_id: callback.message.chat.id,
        message_id: callback.message.message_id,
        reply_markup: {
          inline_keyboard: [[{ text: "⬅️ Назад к вопросам", callback_data: `back_${question.category}` }]],
        },
      });
    }
  } catch (error) {
    console.error("Telegram feedback failed", error instanceof Error ? error.message : "unknown error");
    await telegramApi("answerCallbackQuery", { callback_query_id: callback.id, text: "Не удалось сохранить оценку. Попробуйте позже." });
  }
}

async function sendStats(chatId: number) {
  const ratings = await listQuestionRatings();
  const up = ratings.reduce((sum, item) => sum + item.upCount, 0);
  const down = ratings.reduce((sum, item) => sum + item.downCount, 0);
  const total = up + down;
  if (total === 0) {
    await sendMessage(chatId, "Пока нет ни одной оценки.");
    return;
  }

  const percent = Math.floor((up / total) * 100);
  let text = `📊 <b>Статистика оценок:</b>\n\nВсего оценок: ${total}\n👍 Помогло: ${up} (${percent}%)\n👎 Не помогло: ${down}\n\n`;
  const problematic = ratings.filter((item) => item.downCount > 0).sort((a, b) => b.downCount - a.downCount).slice(0, 3);
  if (problematic.length > 0) {
    text += "⚠️ <b>Топ проблемных вопросов:</b>\n";
    for (const item of problematic) {
      const question = QUESTIONS[item.questionId]?.question ?? "Вопрос удален или переименован";
      text += `• ${question.length > 40 ? `${question.slice(0, 37)}...` : question} — ${item.downCount} 👎\n`;
    }
  } else {
    text += "🎉 Отлично! Пока нет ни одного вопроса с 👎.\n";
  }
  text += percent >= 80 ? "\n🔥 Отличный результат!" : percent >= 50 ? "\n🙂 Хорошо, но есть куда расти." : "\n⚠️ Внимание! Надо доработать вопросы.";
  await sendMessage(chatId, text);
}

async function sendExport(chatId: number) {
  const ratings = await listQuestionRatings();
  const output = buildFeedbackWorkbook(ratings);
  if (!output) {
    await sendMessage(chatId, "Пока нет оценок для выгрузки.");
    return;
  }
  const token = process.env["BOT_TOKEN"];
  if (!token) throw new Error("BOT_TOKEN is not configured");
  const form = new FormData();
  form.append("chat_id", String(chatId));
  form.append("caption", "📊 Готовая статистика в Excel. Открывается двойным кликом!");
  form.append("document", new Blob([output], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "statistics_report.xlsx");
  const response = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, { method: "POST", body: form });
  if (!response.ok) throw new Error("Telegram document export failed");
}

async function handleFreeText(message: TelegramMessage, text: string) {
  const thinkingMessageId = await sendMessage(message.chat.id, "🔍 Ищу информацию в документах...");
  try {
    await telegramApi("sendChatAction", { chat_id: message.chat.id, action: "typing" });
    const response = await answerQuestion(text);
    if (thinkingMessageId) {
      await telegramApi("deleteMessage", { chat_id: message.chat.id, message_id: thinkingMessageId });
    }
    if (response.kind === "curated" && response.questionId) {
      const question = QUESTIONS[response.questionId];
      if (!question) return;
      const ratings = await ratingsFor(response.questionId);
      await sendMessage(message.chat.id, curatedText(response.questionId, ratings.upCount, ratings.downCount), answerMenu(question.category, response.questionId));
      return;
    }

    let answer = response.answer;
    if (response.kind === "documents" && response.contexts) {
      answer += `\n\n${response.contexts.map((item) => `📄 ${item.documentName}\n${item.content}`).join("\n\n")}`;
    }
    await sendMessage(message.chat.id, answer, undefined, false);
  } catch (error) {
    console.error("Telegram free-text answer failed", error instanceof Error ? error.message : "unknown error");
    if (thinkingMessageId) {
      await telegramApi("deleteMessage", { chat_id: message.chat.id, message_id: thinkingMessageId }).catch(() => undefined);
    }
    await sendMessage(message.chat.id, "Извини, при поиске информации произошла ошибка. Попробуй позже.", undefined, false);
  }
}

async function handleMessage(message: TelegramMessage) {
  const from = message.from;
  if (!from) return;
  const text = message.text?.trim();
  if (!text) {
    await sendMessage(message.chat.id, "Я не понял вопрос 🤔\nПожалуйста, выбери категорию из меню ниже или напиши свой вопрос текстом.", mainMenu(), false);
    return;
  }

  if (text === "/start") {
    await sendMessage(message.chat.id, `Привет, ${from.first_name ?? "студент"}! 👋\nЯ — ассистент первокурсника.\nВыбери категорию на клавиатуре внизу или просто напиши свой вопрос текстом:`, mainMenu(), false);
    return;
  }
  if (text === "/help" || text === "🆘 Помощь") {
    await sendMessage(message.chat.id, HELP_TEXT, mainMenu(), false);
    return;
  }
  if (text === "/stats" || text === "/export") {
    if (!ADMIN_IDS.has(from.id)) {
      await sendMessage(message.chat.id, "У вас нет прав для этой команды.", undefined, false);
      return;
    }
    if (text === "/stats") await sendStats(message.chat.id);
    else await sendExport(message.chat.id);
    return;
  }

  const category = MENU_TO_CATEGORY[text];
  if (category) {
    await sendMessage(message.chat.id, `Вопросы по теме <b>«${category}»</b>:`, categoryMenu(category));
    return;
  }
  if (!text.startsWith("/")) {
    await handleFreeText(message, text);
    return;
  }
  await sendMessage(message.chat.id, "Я не понял вопрос 🤔\nПожалуйста, выбери категорию из меню ниже или напиши свой вопрос текстом.", mainMenu(), false);
}

export async function handleTelegramUpdate(update: TelegramUpdate) {
  if (update.message) {
    await handleMessage(update.message);
    return;
  }
  const callback = update.callback_query;
  if (!callback) return;
  const data = callback.data ?? "";
  if (data.startsWith("q_")) {
    await showAnswer(callback, data.slice(2));
    return;
  }
  if (data.startsWith("rate_")) {
    await handleRating(callback, data);
    return;
  }
  if (data.startsWith("back_") && callback.message) {
    const category = data.slice(5);
    if (CATEGORY_ORDER.includes(category as (typeof CATEGORY_ORDER)[number])) {
      await editMessageText(callback.message, `Выбери вопрос по теме <b>«${category}»</b>:`, categoryMenu(category));
    }
    await telegramApi("answerCallbackQuery", { callback_query_id: callback.id });
    return;
  }
  if (data === "help") {
    await sendMessage(callback.from.id, HELP_TEXT, mainMenu(), false);
    await telegramApi("answerCallbackQuery", { callback_query_id: callback.id });
    return;
  }
  await telegramApi("answerCallbackQuery", { callback_query_id: callback.id });
}
