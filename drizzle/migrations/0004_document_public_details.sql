ALTER TABLE public.document_records
  ADD COLUMN doc_type text NOT NULL DEFAULT '',
  ADD COLUMN holder text NOT NULL DEFAULT '',
  ADD COLUMN reserves text NOT NULL DEFAULT '';

DROP FUNCTION IF EXISTS public.verify_document(text);
CREATE FUNCTION public.verify_document(_ref text)
RETURNS TABLE(ref text, title text, description text, created_at timestamptz, doc_type text, holder text, reserves text, file_path text, mime_type text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT d.ref, d.title, d.description, d.created_at, d.doc_type, d.holder, d.reserves, d.file_path, d.mime_type
  FROM public.document_records d
  WHERE d.status = 'published' AND d.ref = upper(trim(_ref))
  LIMIT 1
$$;
GRANT EXECUTE ON FUNCTION public.verify_document(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_published_document_file(_path text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.document_records WHERE file_path = _path AND status = 'published')
$$;
GRANT EXECUTE ON FUNCTION public.is_published_document_file(text) TO anon, authenticated;

CREATE POLICY "public reads published document files" ON storage.objects
FOR SELECT TO anon, authenticated
USING (bucket_id = 'admin-documents' AND public.is_published_document_file(name));