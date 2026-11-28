ALTER TABLE public.collector_requests ADD COLUMN amount_usd integer, ADD COLUMN payment_ref text NOT NULL DEFAULT '', ADD COLUMN paid_at timestamptz;
ALTER TABLE public.collector_requests DROP CONSTRAINT collector_requests_payment_status_check;
ALTER TABLE public.collector_requests ADD CONSTRAINT collector_requests_payment_status_check CHECK (payment_status IN ('unpaid','test_paid','paid'));
CREATE FUNCTION public.collector_price(_kind text, _category text) RETURNS integer LANGUAGE sql IMMUTABLE SET search_path = public AS $$
 SELECT (CASE _kind WHEN 'card' THEN 50 WHEN 'artwork' THEN 75 WHEN 'ownership' THEN 150 END)
  + CASE WHEN _kind = 'card' THEN 0 ELSE CASE _category WHEN 'sculpture' THEN 25 WHEN 'painting' THEN 25 WHEN 'textile' THEN 15 WHEN 'ceramic' THEN 15 WHEN 'jewelry' THEN 40 ELSE 0 END END
$$;
CREATE FUNCTION public.simulate_test_payment(_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 UPDATE public.collector_requests SET payment_status = 'test_paid', amount_usd = public.collector_price(kind, category), payment_ref = 'TEST-' || upper(substr(md5(random()::text), 1, 10)), paid_at = now()
 WHERE id = _id AND user_id = auth.uid() AND payment_status = 'unpaid';
 IF NOT FOUND THEN RAISE EXCEPTION 'Demande introuvable ou déjà réglée'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.simulate_test_payment(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.simulate_test_payment(uuid) TO authenticated;
CREATE FUNCTION public.mark_request_paid(_id uuid, _ref text, _amount integer) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
 UPDATE public.collector_requests SET payment_status = 'paid', payment_ref = _ref, amount_usd = _amount, paid_at = now() WHERE id = _id AND payment_status <> 'paid'
$$;
REVOKE ALL ON FUNCTION public.mark_request_paid(uuid, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_request_paid(uuid, text, integer) TO service_role;