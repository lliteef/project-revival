import { Link } from "@tanstack/react-router";
import { BookOpen, FileText, Home } from "lucide-react";
import guideLogo from "@/assets/gid-logo.png.asset.json";

const navigation = [
  { to: "/", label: "Главная", icon: Home },
  { to: "/answers", label: "Все вопросы", icon: BookOpen },
  // { to: "/documents", label: "Документы", icon: FileText },
] as const;

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <Link to="/" className="flex items-center gap-3" aria-label="Политех-Гид — на главную">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <img src={guideLogo.url} alt="" width={40} height={40} className="size-9 object-contain" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-sm font-bold tracking-tight">Политех Гид</span>
            <span className="block text-xs text-muted-foreground">помощник первокурсника</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 overflow-x-auto rounded-2xl bg-secondary p-1" aria-label="Основная навигация">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/", includeSearch: false }}
                className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors sm:text-sm"
                activeProps={{ className: "bg-primary text-primary-foreground shadow-sm" }}
                inactiveProps={{ className: "text-muted-foreground hover:bg-background hover:text-foreground" }}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
