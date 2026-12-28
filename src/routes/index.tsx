import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { z } from "zod";
import { HomeHero } from "@/components/home-hero";
import { HomeAnswers } from "@/components/home-answers";
import { ratingsQueryOptions } from "@/lib/assistant.queries";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  question: z.string().optional(),
});

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  loader: ({ context }) => context.queryClient.ensureQueryData(ratingsQueryOptions),
  head: () => ({
    meta: [
      { title: "Политех-Гид — ответы первокурснику" },
      { name: "description", content: "Готовые ответы первокурсникам Мосполитеха по официальным документам: учёба, стипендии, общежитие и навигация." },
      { property: "og:title", content: "Политех-Гид — ответы первокурснику" },
      { property: "og:description", content: "Библиотека готовых ответов и поиск по официальным документам Мосполитеха." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
  errorComponent: HomeError,
  notFoundComponent: HomeNotFound,
});

function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeAnswers />
    </>
  );
}

function HomeError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Не удалось загрузить ответы</h1>
      <p className="mt-3 text-muted-foreground">Обновите страницу или попробуйте открыть главную немного позже.</p>
    </div>
  );
}

function HomeNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Ответы не найдены</h1>
    </div>
  );
}
