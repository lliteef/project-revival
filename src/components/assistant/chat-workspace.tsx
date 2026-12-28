import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { FileText, LoaderCircle, Send, X } from "lucide-react";
import guideLogo from "@/assets/gid-logo.png.asset.json";
import { askAssistant } from "@/lib/assistant.functions";
import type { AssistantResponse } from "@/lib/assistant.types";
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

export function FloatingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 0,
      role: "assistant",
      text: "Привет! Я Политех-Гид. Задайте вопрос — я найду ответ в базе первокурсника и официальных документах.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const ask = useServerFn(askAssistant);
  const mutation = useMutation({
    mutationFn: (question: string) => ask({ data: { question } }),
  });

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [messages, mutation.isPending, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    textareaRef.current?.focus();
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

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
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          aria-label="Чат с Политех-Гидом"
          className="flex h-[min(620px,calc(100dvh-7rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border bg-card shadow-xl"
        >
          <div className="flex shrink-0 items-center gap-3 border-b px-4 py-3">
            <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary">
              <img src={guideLogo.url} alt="" width={36} height={36} className="size-8 object-contain" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold">Политех-Гид</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-accent" />
                Ответы на основе документов
              </p>
            </div>
          </div>

          <div className="chat-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
            <div className="flex flex-col gap-4">
              {messages.map((message) => (
                <div key={message.id} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div
                    className={
                      message.role === "user"
                        ? "max-w-[88%] rounded-3xl rounded-tr-md bg-primary px-4 py-3 text-sm leading-6 text-primary-foreground"
                        : "max-w-[94%] rounded-3xl rounded-tl-md bg-secondary px-4 py-4 text-sm text-foreground"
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
                            <p className="flex items-start gap-2 text-xs font-semibold text-accent">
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
                      className="rounded-full border bg-background px-3 py-2 text-left text-xs leading-5 text-muted-foreground transition-colors hover:border-accent hover:text-accent"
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
            className="shrink-0 border-t bg-background p-3"
            onSubmit={(event) => {
              event.preventDefault();
              void send(draft);
            }}
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={textareaRef}
                aria-label="Ваш вопрос"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void send(draft);
                  }
                }}
                placeholder="Например: Как заказать справку?"
                rows={2}
                className="min-h-11 flex-1 resize-none rounded-2xl border bg-card px-3 py-3 text-sm outline-hidden transition-colors placeholder:text-muted-foreground focus:border-accent focus:ring-3 focus:ring-accent/10"
              />
              <button
                type="submit"
                aria-label="Отправить вопрос"
                disabled={!draft.trim() || mutation.isPending}
                className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">По спорным ситуациям уточняйте решение в деканате или МФЦ.</p>
          </form>
        </section>
      )}

      <button
        type="button"
        aria-label={isOpen ? "Закрыть чат с Политех-Гидом" : "Открыть чат с Политех-Гидом"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:-translate-y-0.5"
      >
        {isOpen ? <X className="size-5" /> : <img src={guideLogo.url} alt="" width={44} height={44} className="size-11 object-contain" />}
      </button>
    </div>
  );
}
