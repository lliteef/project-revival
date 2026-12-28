import { ChevronDown } from "lucide-react";
import { AnswerContent } from "@/components/assistant/answer-content";
import { FeedbackButtons } from "@/components/assistant/feedback-buttons";
import type { QuestionRating } from "@/lib/assistant.types";
import type { Question } from "@/lib/questions";

interface AnswerAccordionProps {
  id: string;
  item: Question;
  isOpen: boolean;
  onToggle: () => void;
  rating: QuestionRating | undefined;
}

export function AnswerAccordion({ id, item, isOpen, onToggle, rating }: AnswerAccordionProps) {
  return (
    <article className={`rounded-3xl border bg-card transition-colors ${isOpen ? "border-accent/60" : "hover:border-foreground/20"}`}>
      <button
        type="button"
        id={`question-button-${id}`}
        onClick={onToggle}
        className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6"
        aria-expanded={isOpen}
        aria-controls={`answer-${id}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium text-accent">{item.category}</span>
          <span className="mt-1.5 block font-medium leading-6">{item.question}</span>
        </span>
        <ChevronDown className={`size-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      {isOpen && (
        <div
          id={`answer-${id}`}
          role="region"
          aria-labelledby={`question-button-${id}`}
          className="border-t px-5 py-5 text-sm sm:px-6"
        >
          <AnswerContent text={item.answer} />
          <p className="mt-4 text-xs text-muted-foreground">Источник: {item.source}</p>
          <FeedbackButtons questionId={id} upCount={rating?.upCount ?? 0} downCount={rating?.downCount ?? 0} />
        </div>
      )}
    </article>
  );
}
