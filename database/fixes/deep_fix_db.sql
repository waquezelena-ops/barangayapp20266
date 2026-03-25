-- BARANGAY HUB: DEEP SYSTEMIC FIXES
-- Adding ID generation defaults for robustness across all modules.

-- Ensure pgcrypto or uuid-ossp is available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Apply ID defaults to tables that currently have NULL defaults
ALTER TABLE public.benefit_applications ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE public.benefit_programs ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE public.complaints ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE public.inventory ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE public.medical_records ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE public.notifications ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE public.profiles ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE public.sos_alerts ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE public.sos_incident_logs ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;

-- Additional robustness: ensure created_at is always set for critical tables
ALTER TABLE public.benefit_applications ALTER COLUMN created_at SET DEFAULT NOW();
ALTER TABLE public.benefit_programs ALTER COLUMN created_at SET DEFAULT NOW();
ALTER TABLE public.complaints ALTER COLUMN date SET DEFAULT CURRENT_DATE::text;

-- Verify and ensure consistency for existing UUID columns that might lack defaults
ALTER TABLE public.health_medicine_requests ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.health_records ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.lupon_complaints ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.marketplace_listings ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.relief_allocations ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.relief_distributions ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.sk_projects ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.community_projects ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.evacuation_centers ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.verifications ALTER COLUMN id SET DEFAULT gen_random_uuid();
