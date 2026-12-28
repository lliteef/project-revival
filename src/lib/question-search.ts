import { QUESTIONS, type Question } from "@/lib/questions";

export interface QuestionMatch {
  id: string;
  question: Question;
  score: number;
}

function normalize(value: string) {
  return value.toLocaleLowerCase("ru-RU").replace(/[ё]/g, "е").replace(/\s+/g, " ").trim();
}

function levenshtein(a: string, b: string) {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const substitutionCost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        (current[j - 1] ?? 0) + 1,
        (previous[j] ?? 0) + 1,
        (previous[j - 1] ?? 0) + substitutionCost,
      );
    }
    previous = current;
  }

  return previous[b.length] ?? Math.max(a.length, b.length);
}

export function findBestQuestion(input: string): QuestionMatch | null {
  const normalizedInput = normalize(input);
  if (!normalizedInput) return null;

  let best: QuestionMatch | null = null;
  for (const [id, question] of Object.entries(QUESTIONS)) {
    const candidate = normalize(question.question);
    const distance = levenshtein(normalizedInput, candidate);
    const score = 1 - distance / Math.max(normalizedInput.length, candidate.length, 1);
    if (!best || score > best.score) best = { id, question, score };
  }

  return best && best.score >= 0.8 ? best : null;
}
