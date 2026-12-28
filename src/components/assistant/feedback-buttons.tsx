import { useState } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { submitFeedback } from "@/lib/assistant.functions";

interface FeedbackButtonsProps {
  questionId: string;
  upCount?: number;
  downCount?: number;
}

export function FeedbackButtons({ questionId, upCount = 0, downCount = 0 }: FeedbackButtonsProps) {
  const [voted, setVoted] = useState<"up" | "down" | null>(null);
  const [counts, setCounts] = useState({ up: upCount, down: downCount });
  const queryClient = useQueryClient();
  const save = useServerFn(submitFeedback);
  const mutation = useMutation({
    mutationFn: (rating: "up" | "down") => save({ data: { questionId, rating } }),
    onSuccess: (_, rating) => {
      setVoted(rating);
      setCounts((current) => ({ ...current, [rating]: current[rating] + 1 }));
      void queryClient.invalidateQueries({ queryKey: ["question-ratings"] });
    },
  });

  return (
    <div className="mt-4 border-t pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs text-muted-foreground">Ответ был полезен?</span>
        <button
          type="button"
          aria-label="Ответ помог"
          disabled={voted !== null || mutation.isPending}
          onClick={() => mutation.mutate("up")}
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-default disabled:opacity-60"
        >
          <ThumbsUp className="size-3.5" /> {counts.up}
        </button>
        <button
          type="button"
          aria-label="Ответ не помог"
          disabled={voted !== null || mutation.isPending}
          onClick={() => mutation.mutate("down")}
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-secondary disabled:cursor-default disabled:opacity-60"
        >
          <ThumbsDown className="size-3.5" /> {counts.down}
        </button>
      </div>
      {voted && <p className="mt-2 text-xs text-muted-foreground">Спасибо! Ваша оценка сохранена.</p>}
      {mutation.isError && <p className="mt-2 text-xs text-destructive">Не удалось сохранить оценку. Попробуйте ещё раз.</p>}
    </div>
  );
}
