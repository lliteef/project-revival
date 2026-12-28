import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, FileText, Languages } from "lucide-react";
import { DOCUMENTS } from "@/lib/documents";

export const Route = createFileRoute("/documents")({
  head: () => ({
    meta: [
      { title: "Официальные документы — Политех-Гид" },
      { name: "description", content: "13 официальных документов Мосполитеха, которые использует помощник первокурсника." },
      { property: "og:title", content: "Официальные документы — Политех-Гид" },
      { property: "og:description", content: "Правила, регламенты, приказы и инструкции Мосполитеха из базы помощника." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DocumentsPage,
});

function DocumentsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="max-w-2xl">
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <FileText className="size-4" />
          База знаний
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Официальные документы</h1>
        <p className="mt-4 leading-7 text-muted-foreground">Все 13 файлов из исходного проекта сохранены. Откройте нужный документ, чтобы проверить полную формулировку.</p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DOCUMENTS.map((document) => (
          <article key={document.fileName} className="flex flex-col rounded-3xl border bg-card p-5 transition-colors hover:border-primary/35">
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
                <FileText className="size-5" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
                <Languages className="size-3" />
                {document.language}
              </span>
            </div>
            <h2 className="mt-5 font-display text-base font-bold leading-6">{document.title}</h2>
            <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{document.description}</p>
            <p className="mt-4 truncate text-xs text-muted-foreground">{document.fileName}</p>
            <a
              href={document.url}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Открыть PDF
              <ExternalLink className="size-4" />
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
