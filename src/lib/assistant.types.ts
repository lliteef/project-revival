export interface KnowledgeContext {
  documentName: string;
  content: string;
  score: number;
}

export interface AssistantResponse {
  kind: "curated" | "ai" | "documents" | "not_found";
  answer: string;
  questionId?: string;
  source?: string;
  contexts?: KnowledgeContext[];
}

export interface QuestionRating {
  questionId: string;
  upCount: number;
  downCount: number;
}
