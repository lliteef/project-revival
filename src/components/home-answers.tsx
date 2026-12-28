import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { BookOpen, ChevronRight, Search } from "lucide-react";
import { AnswerAccordion } from "@/components/answers/answer-accordion";
import { ratingsQueryOptions } from "@/lib/assistant.queries";
import { CATEGORY_ORDER, QUESTIONS, getQuestionsByCategory } from "@/lib/questions";

const routeApi = getRouteApi("/");

type SearchUpdate = {
  q?: string | undefined;
  category?: string | undefined;
  question?: string | undefined;
};

export function HomeAnswers() {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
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
    <section id="answers" className="mx-auto grid max-w-7xl scroll-mt-24 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-8 lg:py-14">
      <aside className="rounded-3xl border bg-card p-4 lg:sticky lg:top-24 lg:self-start">
        <div className="flex items-center gap-2 px-2">
          <BookOpen className="size-4 text-accent" />
          <h2 className="font-display text-sm font-bold">Быстрые темы</h2>
        </div>
        <p className="mt-2 px-2 text-xs leading-5 text-muted-foreground">Выберите тему — нужные вопросы откроются справа</p>
        <div className="mt-4 grid gap-1">
          <button
            type="button"
            aria-pressed={!search.category}
            onClick={() => updateSearch({ category: undefined, question: undefined })}
            className={`group flex items-center justify-between gap-3 rounded-2xl px-3 py-3 text-left text-sm transition-colors ${!search.category ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
          >
            <span className="min-w-0">
              <span className="block truncate font-medium">Все темы</span>
              <span className={`mt-0.5 block text-xs ${!search.category ? "text-primary-foreground/65" : "text-muted-foreground"}`}>
                {Object.keys(QUESTIONS).length} вопросов
              </span>
            </span>
            <ChevronRight className={`size-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${!search.category ? "text-primary-foreground/70" : "text-muted-foreground"}`} />
          </button>
          {CATEGORY_ORDER.map((category) => {
            const isActive = search.category === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => updateSearch({ category: isActive ? undefined : category, question: undefined })}
                className={`group flex items-center justify-between gap-3 rounded-2xl px-3 py-3 text-left text-sm transition-colors ${isActive ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{category}</span>
                  <span className={`mt-0.5 block text-xs ${isActive ? "text-primary-foreground/65" : "text-muted-foreground"}`}>
                    {getQuestionsByCategory(category).length} вопросов
                  </span>
                </span>
                <ChevronRight className={`size-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${isActive ? "text-primary-foreground/70" : "text-muted-foreground"}`} />
              </button>
            );
          })}
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-accent">Библиотека первокурсника</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">Что хотите узнать?</h2>
            <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">Короткие ответы по официальным документам — раскройте вопрос, чтобы увидеть подробности и источник.</p>
          </div>
          <p className="shrink-0 text-sm text-muted-foreground">{visibleQuestions.length} из {Object.keys(QUESTIONS).length}</p>
        </div>

        <div className="relative mt-6">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            aria-label="Поиск по вопросам на главной"
            value={search.q ?? ""}
            onChange={(event) => updateSearch({ q: event.target.value || undefined, question: undefined })}
            placeholder="Найти вопрос или слово в ответе"
            className="h-13 w-full rounded-2xl border bg-card pl-11 pr-4 text-sm outline-hidden transition-colors focus:border-accent focus:ring-3 focus:ring-accent/10"
          />
        </div>

        <div className="mt-5 grid gap-3">
          {visibleQuestions.map(([id, item]) => (
            <AnswerAccordion
              key={id}
              id={id}
              item={item}
              isOpen={selectedId === id}
              onToggle={() => updateSearch({ question: selectedId === id ? undefined : id })}
              rating={ratings.find((entry) => entry.questionId === id)}
            />
          ))}
        </div>

        {visibleQuestions.length === 0 && (
          <div className="mt-6 rounded-3xl border bg-card p-10 text-center">
            <Search className="mx-auto size-6 text-muted-foreground" />
            <h3 className="mt-3 font-display text-lg font-bold">Ничего не найдено</h3>
            <p className="mt-2 text-sm text-muted-foreground">Попробуйте другое слово или выберите другую тему.</p>
          </div>
        )}
      </div>
    </section>
  );
}
