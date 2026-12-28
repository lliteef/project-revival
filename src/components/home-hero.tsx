import { Link } from "@tanstack/react-router";
import { ArrowDown, BookOpen, FileText, Sparkles } from "lucide-react";
import guideLogo from "@/assets/gid-logo.png.asset.json";

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-primary text-primary-foreground">
      <svg
        aria-hidden="true"
        viewBox="0 0 440 440"
        className="pointer-events-none absolute -right-32 -top-40 size-[540px] text-primary-foreground/20"
      >
        <defs>
          <pattern id="hero-dot-pattern" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="2.5" r="1.6" fill="currentColor" />
          </pattern>
        </defs>
        <circle
          cx="220"
          cy="220"
          r="150"
          fill="none"
          stroke="url(#hero-dot-pattern)"
          strokeWidth="62"
          strokeDasharray="720 230"
          strokeLinecap="round"
          transform="rotate(-45 220 220)"
        />
        <circle cx="365" cy="105" r="34" fill="currentColor" />
      </svg>
      <div className="pointer-events-none absolute bottom-10 left-6 size-3 rounded-full bg-accent sm:left-12" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:px-8 lg:py-16">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-1.5 text-xs font-medium">
            <Sparkles className="size-3.5 text-accent" />
            По официальным документам Мосполитеха
          </div>
          <h1 className="mt-6 max-w-3xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Всё для уверенного старта в Политехе
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-primary-foreground/75 sm:text-lg">
            Расписание, стипендии, общежитие, проектная деятельность и другие вопросы — в понятной библиотеке для первокурсника.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#answers"
              className="inline-flex items-center gap-2 rounded-2xl bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-transform hover:-translate-y-0.5"
            >
              <BookOpen className="size-4" />
              Найти готовый ответ
              <ArrowDown className="size-4" />
            </a>
            <Link
              to="/documents"
              className="inline-flex items-center gap-2 rounded-2xl border border-primary-foreground/25 px-5 py-3 text-sm font-semibold transition-colors hover:bg-primary-foreground/10"
            >
              <FileText className="size-4" />
              Документы
            </Link>
          </div>
        </div>

        <div className="grid gap-3">
          <div className="flex items-center gap-5 rounded-3xl bg-primary-foreground/10 p-5">
            <img
              src={guideLogo.url}
              alt="Политех-Гид"
              width={144}
              height={144}
              fetchPriority="high"
              className="size-28 shrink-0 object-contain sm:size-32"
            />
            <div className="min-w-0">
              <p className="font-display text-lg font-bold">Политех-Гид</p>
              <p className="mt-2 text-sm leading-6 text-primary-foreground/70">Ваш робот-помощник по жизни в университете</p>
              <div className="mt-3 flex gap-1.5" aria-hidden="true">
                <span className="size-2 rounded-full bg-accent" />
                <span className="size-2 rounded-full bg-brand-purple" />
                <span className="size-2 rounded-full bg-brand-blue" />
                <span className="size-2 rounded-full bg-brand-green" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-3xl bg-primary-foreground/10 p-4">
              <div className="font-display text-2xl font-bold">37</div>
              <div className="mt-1 text-xs leading-5 text-primary-foreground/65">готовых ответов</div>
              <BookOpen className="mt-3 size-5 text-accent" />
            </div>
            <div className="rounded-3xl bg-primary-foreground/10 p-4">
              <div className="font-display text-2xl font-bold">13</div>
              <div className="mt-1 text-xs leading-5 text-primary-foreground/65">документов</div>
              <FileText className="mt-3 size-5 text-brand-blue" />
            </div>
            <div className="rounded-3xl bg-primary-foreground/10 p-4">
              <div className="font-display text-2xl font-bold">7</div>
              <div className="mt-1 text-xs leading-5 text-primary-foreground/65">студенческих тем</div>
              <Sparkles className="mt-3 size-5 text-brand-green" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
