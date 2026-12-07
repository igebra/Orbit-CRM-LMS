BEGIN;
CREATE TABLE public.hubspot_leads (
  source_key text PRIMARY KEY CHECK (length(btrim(source_key))>0),
  source_row integer NOT NULL UNIQUE CHECK (source_row>=2),
  create_date text,
  student_name text,
  grade_first text,
  grade_second text,
  email text,
  phone_number text,
  state_city text,
  student_country text,
  partner_id text,
  lead_source text,
  traffic_source_detail text,
  raw_cells jsonb NOT NULL CHECK (jsonb_typeof(raw_cells)='array'),
  imported_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.hubspot_leads ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.hubspot_leads FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.hubspot_leads TO authenticated;
CREATE POLICY hubspot_leads_crm_read ON public.hubspot_leads
  FOR SELECT TO authenticated USING ((SELECT public.can_view_crm()));
COMMENT ON TABLE public.hubspot_leads IS 'Read-only historical HubSpot master list, isolated from active CRM leads; source data is imported separately and never committed to Git.';
COMMIT;