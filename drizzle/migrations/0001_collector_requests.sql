CREATE TABLE public.collector_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 kind text NOT NULL CHECK (kind IN ('card','artwork','ownership')),
 full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 150),
 email text NOT NULL CHECK (char_length(email) <= 255 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 phone text NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 30 AND phone ~ '^[+0-9 ()-]+$'),
 address text NOT NULL CHECK (char_length(trim(address)) BETWEEN 5 AND 500),
 title text NOT NULL DEFAULT '' CHECK (char_length(title) <= 200),
 category text NOT NULL DEFAULT '' CHECK (category IN ('','sculpture','painting','textile','ceramic','jewelry','other')),
 material text NOT NULL DEFAULT '' CHECK (char_length(material) <= 200),
 dimensions text NOT NULL DEFAULT '' CHECK (char_length(dimensions) <= 100),
 era text NOT NULL DEFAULT '' CHECK (char_length(era) <= 100),
 provenance text NOT NULL DEFAULT '' CHECK (char_length(provenance) <= 2000),
 description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 3000),
 image_path text NOT NULL DEFAULT '',
 document_path text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'awaiting_pricing' CHECK (status = 'awaiting_pricing'),
 payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status = 'unpaid'),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (kind = 'card' OR (char_length(trim(title)) >= 2 AND category <> '' AND char_length(trim(material)) >= 2 AND char_length(trim(dimensions)) >= 1 AND char_length(trim(era)) >= 1 AND char_length(trim(provenance)) >= 10 AND char_length(trim(description)) >= 10 AND image_path <> '')),
 CHECK (kind <> 'ownership' OR document_path <> '')
);
GRANT SELECT, INSERT ON public.collector_requests TO authenticated;
GRANT ALL ON public.collector_requests TO service_role;
ALTER TABLE public.collector_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owners submit collector requests" ON public.collector_requests FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'awaiting_pricing' AND payment_status = 'unpaid');
CREATE POLICY "owners read collector requests" ON public.collector_requests FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "admins read collector requests" ON public.collector_requests FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX collector_requests_owner_date ON public.collector_requests(user_id, created_at DESC);
CREATE FUNCTION public.validate_collector_attachments() RETURNS trigger LANGUAGE plpgsql SET search_path = public, storage AS $$
DECLARE p text;
BEGIN
 FOREACH p IN ARRAY ARRAY[NEW.image_path, NEW.document_path] LOOP
  IF p <> '' THEN
   IF p NOT LIKE NEW.user_id::text || '/' || NEW.id::text || '/%' OR NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id = 'collector-documents' AND name = p) THEN
    RAISE EXCEPTION 'Invalid or missing attachment';
   END IF;
  END IF;
 END LOOP;
 RETURN NEW;
END;
$$;
CREATE TRIGGER validate_collector_attachments BEFORE INSERT ON public.collector_requests FOR EACH ROW EXECUTE FUNCTION public.validate_collector_attachments();
CREATE POLICY "owners upload collector documents" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'collector-documents' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "owners read collector documents" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'collector-documents' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "admins read collector documents" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'collector-documents' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "owners remove unattached collector documents" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'collector-documents' AND (storage.foldername(name))[1] = auth.uid()::text AND NOT EXISTS (SELECT 1 FROM public.collector_requests r WHERE r.user_id = auth.uid() AND (r.image_path = name OR r.document_path = name)));