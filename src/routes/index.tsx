import { createFileRoute } from "@tanstack/react-router";
import { HomeHero } from "@/components/home-hero";
import { ChatWorkspace } from "@/components/assistant/chat-workspace";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Политех-Гид — помощник первокурсника" },
      { name: "description", content: "Ответы на вопросы первокурсников Мосполитеха по официальным документам: учёба, стипендии, общежитие и навигация." },
      { property: "og:title", content: "Политех-Гид — помощник первокурсника" },
      { property: "og:description", content: "Готовые ответы и поиск по официальным документам Мосполитеха." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <HomeHero />
      <ChatWorkspace />
    </>
  );
}
