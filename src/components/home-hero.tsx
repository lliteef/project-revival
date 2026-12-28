import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, FileText, Sparkles } from "lucide-react";

export function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-primary-foreground/10" />
      <div className="pointer-events-none absolute -bottom-40 left-1/3 size-96 rounded-full bg-primary-foreground/5" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:px-8 lg:py-16">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-1.5 text-xs font-medium">
            <Sparkles className="size-3.5" />
            По официальным документам Мосполитеха
          </div>
          <h1 className="mt-6 max-w-3xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Всё для уверенного старта в Политехе
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-primary-foreground/80 sm:text-lg">
            Расписание, стипендии, общежитие, проектная деятельность и сотня других вопросов — в одном помощнике для первокурсника.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/answers"
              className="inline-flex items-center gap-2 rounded-2xl bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-transform hover:-translate-y-0.5"
            >
              <BookOpen className="size-4" />
              Готовые ответы
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/documents"
              className="inline-flex items-center gap-2 rounded-2xl border border-primary-foreground/25 px-5 py-3 text-sm font-semibold transition-colors hover:bg-primary-foreground/10"
            >
              <FileText className="size-4" />
              Документы
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
          <div className="rounded-3xl bg-primary-foreground/10 p-4 lg:flex lg:items-center lg:justify-between lg:p-5">
            <div>
              <div className="font-display text-2xl font-bold lg:text-3xl">37</div>
              <div className="mt-1 text-xs text-primary-foreground/70">готовых ответов</div>
            </div>
            <BookOpen className="mt-3 size-5 text-primary-foreground/60 lg:mt-0" />
          </div>
          <div className="rounded-3xl bg-primary-foreground/10 p-4 lg:flex lg:items-center lg:justify-between lg:p-5">
            <div>
              <div className="font-display text-2xl font-bold lg:text-3xl">13</div>
              <div className="mt-1 text-xs text-primary-foreground/70">документов</div>
            </div>
            <FileText className="mt-3 size-5 text-primary-foreground/60 lg:mt-0" />
          </div>
          <div className="rounded-3xl bg-primary-foreground/10 p-4 lg:flex lg:items-center lg:justify-between lg:p-5">
            <div>
              <div className="font-display text-2xl font-bold lg:text-3xl">7</div>
              <div className="mt-1 text-xs text-primary-foreground/70">студенческих тем</div>
            </div>
            <Sparkles className="mt-3 size-5 text-primary-foreground/60 lg:mt-0" />
          </div>
        </div>
      </div>
    </section>
  );
}
