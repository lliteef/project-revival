import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BookOpen, ChevronRight, FileText, LoaderCircle, MessageCircle, Send } from "lucide-react";
import { askAssistant } from "@/lib/assistant.functions";
import type { AssistantResponse } from "@/lib/assistant.types";
import { CATEGORY_ORDER, getQuestionsByCategory } from "@/lib/questions";
import { AnswerContent } from "@/components/assistant/answer-content";
import { FeedbackButtons } from "@/components/assistant/feedback-buttons";

interface ChatItem {
  id: number;
  role: "user" | "assistant";
  text: string;
  response?: AssistantResponse;
}

const suggestions = [
  "Как узнать свое расписание на завтра/на неделю?",
  "Как получить стипендию и когда ее платят?",
  "Какие документы нужны для заселения в общежитие?",
];

export function ChatWorkspace() {
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 0,
      role: "assistant",
      text: "Привет! Я Политех-Гид. Выберите готовый вопрос или напишите свой — я найду ответ в базе первокурсника и официальных документах.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const ask = useServerFn(askAssistant);
  const mutation = useMutation({
    mutationFn: (question: string) => ask({ data: { question } }),
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, mutation.isPending]);

  async function send(question: string) {
    const trimmed = question.trim();
    if (!trimmed || mutation.isPending) return;
    setDraft("");
    setMessages((current) => [...current, { id: nextId.current++, role: "user", text: trimmed }]);
    try {
      const response = await mutation.mutateAsync(trimmed);
      setMessages((current) => [...current, { id: nextId.current++, role: "assistant", text: response.answer, response }]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: nextId.current++,
          role: "assistant",
          text: "Не удалось получить ответ. Попробуйте ещё раз или выберите вопрос из готовой библиотеки.",
        },
      ]);
    }
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-8 lg:py-12">
      <aside className="rounded-3xl border bg-card p-4 lg:self-start">
        <div className="flex items-center gap-2 px-2">
          <BookOpen className="size-4 text-primary" />
          <h2 className="font-display text-sm font-bold">Быстрые темы</h2>
        </div>
        <p className="mt-2 px-2 text-xs leading-5 text-muted-foreground">Готовые ответы из оригинальной базы помощника</p>
        <div className="mt-4 grid gap-1">
          {CATEGORY_ORDER.map((category) => (
            <Link
              key={category}
              to="/answers"
              search={{ category }}
              className="group flex items-center justify-between gap-3 rounded-2xl px-3 py-3 text-sm transition-colors hover:bg-secondary"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{category}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{getQuestionsByCategory(category).length} вопросов</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </aside>

      <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="flex items-center gap-3 border-b px-5 py-4">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-secondary text-primary">
            <MessageCircle className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-sm font-bold">Спросить Политех-Гида</h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" />
              Ответы на основе документов
            </p>
          </div>
        </div>

        <div className="chat-scroll h-[540px] overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
          <div className="mx-auto flex max-w-3xl flex-col gap-5">
            {messages.map((message) => (
              <div key={message.id} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    message.role === "user"
                      ? "max-w-[85%] rounded-3xl rounded-tr-md bg-primary px-4 py-3 text-sm leading-6 text-primary-foreground"
                      : "max-w-[92%] rounded-3xl rounded-tl-md bg-secondary px-4 py-4 text-sm text-foreground sm:px-5"
                  }
                >
                  {message.response?.kind === "curated" ? (
                    <AnswerContent text={message.response.answer} />
                  ) : (
                    <p className="whitespace-pre-line leading-7">{message.text}</p>
                  )}
                  {message.response?.source && (
                    <p className="mt-3 text-xs text-muted-foreground">Источник: {message.response.source}</p>
                  )}
                  {message.response?.contexts && message.response.kind === "documents" && (
                    <div className="mt-4 grid gap-2">
                      {message.response.contexts.map((context) => (
                        <div key={`${context.documentName}-${context.score}`} className="rounded-2xl border bg-background p-3">
                          <p className="flex items-start gap-2 text-xs font-semibold text-primary">
                            <FileText className="mt-0.5 size-3.5 shrink-0" />
                            {context.documentName}
                          </p>
                          <p className="mt-2 line-clamp-4 text-xs leading-5 text-muted-foreground">{context.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {message.response?.questionId && <FeedbackButtons questionId={message.response.questionId} />}
                </div>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void send(suggestion)}
                    className="rounded-full border bg-background px-3 py-2 text-left text-xs leading-5 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {mutation.isPending && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" />
                Ищу ответ в документах…
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <form
          className="border-t bg-background p-4 sm:p-5"
          onSubmit={(event) => {
            event.preventDefault();
            void send(draft);
          }}
        >
          <div className="mx-auto flex max-w-3xl items-end gap-2">
            <textarea
              aria-label="Ваш вопрос"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send(draft);
                }
              }}
              placeholder="Например: Как заказать справку об обучении?"
              rows={2}
              className="min-h-12 flex-1 resize-none rounded-2xl border bg-card px-4 py-3 text-sm outline-hidden transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-primary/10"
            />
            <button
              type="submit"
              aria-label="Отправить вопрос"
              disabled={!draft.trim() || mutation.isPending}
              className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="size-4" />
            </button>
          </div>
          <p className="mx-auto mt-2 max-w-3xl text-xs text-muted-foreground">По спорным ситуациям уточняйте решение в деканате или МФЦ.</p>
        </form>
      </div>
    </section>
  );
}
