CREATE OR REPLACE VIEW public.question_ratings AS
SELECT
  q.id AS question_id,
  COUNT(f.id) FILTER (WHERE f.rating = 'up')::bigint AS up_count,
  COUNT(f.id) FILTER (WHERE f.rating = 'down')::bigint AS down_count
FROM public.questions q
LEFT JOIN public.feedback f ON f.question_id = q.id
GROUP BY q.id;

GRANT SELECT ON public.question_ratings TO anon, authenticated;
GRANT ALL ON public.question_ratings TO service_role;

CREATE OR REPLACE FUNCTION public.get_question_ratings()
RETURNS TABLE(question_id text, up_count bigint, down_count bigint)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT question_id, up_count, down_count
  FROM public.question_ratings
  ORDER BY question_id;
$$;
REVOKE ALL ON FUNCTION public.get_question_ratings() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_question_ratings() TO anon, authenticated, service_role;
