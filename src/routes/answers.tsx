import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BookOpen, ChevronDown, Search } from "lucide-react";
import { z } from "zod";
import { AnswerContent } from "@/components/assistant/answer-content";
import { FeedbackButtons } from "@/components/assistant/feedback-buttons";
import { ratingsQueryOptions } from "@/lib/assistant.queries";
import { CATEGORY_ORDER, QUESTIONS } from "@/lib/questions";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  question: z.string().optional(),
});

type SearchUpdate = {
  q?: string | undefined;
  category?: string | undefined;
  question?: string | undefined;
};

export const Route = createFileRoute("/answers")({
  validateSearch: searchSchema,
  loader: ({ context }) => context.queryClient.ensureQueryData(ratingsQueryOptions),
  head: () => ({
    meta: [
      { title: "Готовые ответы — Политех-Гид" },
      { name: "description", content: "37 готовых ответов для первокурсников Мосполитеха по семи студенческим темам." },
      { property: "og:title", content: "Готовые ответы — Политех-Гид" },
      { property: "og:description", content: "Вопросы и ответы об учёбе, стипендиях, общежитии и студенческой жизни." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnswersPage,
  errorComponent: AnswersError,
  notFoundComponent: AnswersNotFound,
});

function AnswersPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: ratings } = useSuspenseQuery(ratingsQueryOptions);
  const query = (search.q ?? "").toLocaleLowerCase("ru-RU").trim();
  const visibleQuestions = Object.entries(QUESTIONS).filter(([, item]) => {
    const matchesCategory = !search.category || item.category === search.category;
    const matchesQuery = !query || `${item.question} ${item.answer}`.toLocaleLowerCase("ru-RU").includes(query);
    return matchesCategory && matchesQuery;
  });
  const selectedId = search.question && visibleQuestions.some(([id]) => id === search.question) ? search.question : undefined;

  function updateSearch(next: SearchUpdate) {
    void navigate({ to: ".", search: (previous) => ({ ...previous, ...next }) });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="max-w-2xl">
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <BookOpen className="size-4" />
          Библиотека первокурсника
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Готовые ответы</h1>
        <p className="mt-4 leading-7 text-muted-foreground">Все 37 вопросов из оригинального бота — с источниками, ссылками и оценками полезности.</p>
      </div>

      <div className="relative mt-8 max-w-2xl">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          aria-label="Поиск по готовым ответам"
          value={search.q ?? ""}
          onChange={(event) => updateSearch({ q: event.target.value || undefined, question: undefined })}
          placeholder="Найти вопрос или слово в ответе"
          className="h-13 w-full rounded-2xl border bg-card pl-11 pr-4 text-sm outline-hidden transition-colors focus:border-primary focus:ring-3 focus:ring-primary/10"
        />
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => updateSearch({ category: undefined, question: undefined })}
          className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${!search.category ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"}`}
        >
          Все темы · {Object.keys(QUESTIONS).length}
        </button>
        {CATEGORY_ORDER.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => updateSearch({ category: search.category === category ? undefined : category, question: undefined })}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${search.category === category ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"}`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-3">
        {visibleQuestions.map(([id, item]) => {
          const rating = ratings.find((entry) => entry.questionId === id);
          const isOpen = selectedId === id;
          return (
            <article key={id} className={`rounded-3xl border bg-card transition-colors ${isOpen ? "border-primary/40" : "hover:border-primary/25"}`}>
              <button
                type="button"
                onClick={() => updateSearch({ question: isOpen ? undefined : id })}
                className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6"
                aria-expanded={isOpen}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-primary">{item.category}</span>
                  <span className="mt-1.5 block font-medium leading-6">{item.question}</span>
                </span>
                <ChevronDown className={`size-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && (
                <div className="border-t px-5 py-5 text-sm sm:px-6">
                  <AnswerContent text={item.answer} />
                  <p className="mt-4 text-xs text-muted-foreground">Источник: {item.source}</p>
                  <FeedbackButtons questionId={id} upCount={rating?.upCount ?? 0} downCount={rating?.downCount ?? 0} />
                </div>
              )}
            </article>
          );
        })}
      </div>

      {visibleQuestions.length === 0 && (
        <div className="mt-6 rounded-3xl border bg-card p-10 text-center">
          <Search className="mx-auto size-6 text-muted-foreground" />
          <h2 className="mt-3 font-display text-lg font-bold">Ничего не найдено</h2>
          <p className="mt-2 text-sm text-muted-foreground">Попробуйте другое слово или задайте вопрос помощнику на главной.</p>
        </div>
      )}
    </div>
  );
}

function AnswersError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Не удалось загрузить ответы</h1>
      <p className="mt-3 text-muted-foreground">Обновите страницу или попробуйте открыть библиотеку позже.</p>
    </div>
  );
}

function AnswersNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Ответы не найдены</h1>
    </div>
  );
}
