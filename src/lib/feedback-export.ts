import * as XLSX from "xlsx";
import type { QuestionRating } from "@/lib/assistant.types";
import { QUESTIONS } from "@/lib/questions";

export function buildFeedbackWorkbook(ratings: QuestionRating[]): ArrayBuffer | null {
  const rows = ratings
    .filter((item) => item.upCount + item.downCount > 0)
    .map((item) => ({
      "ID Вопроса": item.questionId,
      "Текст вопроса": QUESTIONS[item.questionId]?.question ?? "Вопрос удален или переименован",
      "👍 Помогло": item.upCount,
      "👎 Не помогло": item.downCount,
      "Всего оценок": item.upCount + item.downCount,
      "Процент полезности": `${Math.floor((item.upCount / (item.upCount + item.downCount)) * 100)}%`,
    }));
  if (rows.length === 0) return null;

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet["!cols"] = [{ wch: 22 }, { wch: 62 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 22 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Статистика ответов");
  return XLSX.write(workbook, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
}
