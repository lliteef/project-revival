import { queryOptions } from "@tanstack/react-query";
import { getQuestionRatings } from "@/lib/assistant.functions";

export const ratingsQueryOptions = queryOptions({
  queryKey: ["question-ratings"],
  queryFn: () => getQuestionRatings(),
});
