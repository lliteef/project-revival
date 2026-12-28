REVOKE SELECT ON public.feedback FROM anon, authenticated;
GRANT SELECT (id, question_id, rating, source, created_at) ON public.feedback TO anon, authenticated;
CREATE POLICY "Public feedback columns" ON public.feedback FOR SELECT TO anon, authenticated USING (true);
ALTER VIEW public.question_ratings SET (security_invoker = true);
