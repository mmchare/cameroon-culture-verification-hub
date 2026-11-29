CREATE TABLE public.document_records (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 ref text NOT NULL UNIQUE DEFAULT ('ICOM-DOC-' || upper(replace(gen_random_uuid()::text, '-', ''))),
 title text NOT NULL DEFAULT '',
 description text NOT NULL DEFAULT '',
 admin_notes text NOT NULL DEFAULT '',
 file_path text NOT NULL,
 file_name text NOT NULL,
 mime_type text NOT NULL,
 created_by uuid NOT NULL DEFAULT auth.uid(),
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT publication_has_description CHECK (status <> 'published' OR (length(trim(title)) >= 2 AND length(trim(description)) >= 20)),
 CONSTRAINT document_lengths CHECK (length(title) <= 200 AND length(description) <= 10000 AND length(admin_notes) <= 6000)
);
GRANT SELECT, INSERT, UPDATE ON public.document_records TO authenticated;
GRANT ALL ON public.document_records TO service_role;
ALTER TABLE public.document_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage document records" ON public.document_records FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE FUNCTION public.validate_admin_document() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF TG_OP = 'UPDATE' AND (NEW.ref <> OLD.ref OR NEW.created_by <> OLD.created_by OR NEW.file_path <> OLD.file_path) THEN RAISE EXCEPTION 'Document identity is immutable'; END IF;
 IF TG_OP = 'INSERT' AND (NEW.created_by <> auth.uid() OR split_part(NEW.file_path, '/', 1) <> auth.uid()::text OR NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id='admin-documents' AND name=NEW.file_path AND owner_id=auth.uid()::text)) THEN RAISE EXCEPTION 'Invalid document attachment'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER validate_admin_document BEFORE INSERT OR UPDATE ON public.document_records FOR EACH ROW EXECUTE FUNCTION public.validate_admin_document();
CREATE FUNCTION public.verify_document(_ref text) RETURNS TABLE(ref text,title text,description text,created_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT d.ref,d.title,d.description,d.created_at FROM public.document_records d WHERE d.ref=upper(trim(_ref)) AND d.status='published' LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.verify_document(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_document(text) TO anon,authenticated;
CREATE POLICY "admins upload document originals" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='admin-documents' AND public.has_role(auth.uid(),'admin') AND (storage.foldername(name))[1]=auth.uid()::text);
CREATE POLICY "admins read document originals" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='admin-documents' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins remove unattached originals" ON storage.objects FOR DELETE TO authenticated USING (bucket_id='admin-documents' AND public.has_role(auth.uid(),'admin') AND (storage.foldername(name))[1]=auth.uid()::text AND NOT EXISTS (SELECT 1 FROM public.document_records d WHERE d.file_path=name));