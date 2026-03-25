-- ============================================================
-- Migration: New Dashboard Gallery Tables
-- Run in Supabase SQL Editor
-- ============================================================

-- 1. Barangay News
CREATE TABLE IF NOT EXISTS public.barangay_news (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  author TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.barangay_news ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read news
CREATE POLICY "Anyone can view barangay news" ON public.barangay_news
  FOR SELECT USING (true);

-- Only staff/admin can insert/update/delete
CREATE POLICY "Staff can manage barangay news" ON public.barangay_news
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()::text AND role IN ('staff', 'official', 'admin')
    )
  );

-- 2. Community Projects
CREATE TABLE IF NOT EXISTS public.community_projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  status TEXT DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'completed', 'planned', 'cancelled')),
  start_date DATE,
  end_date DATE,
  budget NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.community_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view community projects" ON public.community_projects
  FOR SELECT USING (true);

CREATE POLICY "Staff can manage community projects" ON public.community_projects
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()::text AND role IN ('staff', 'official', 'admin')
    )
  );

-- 3. SK Projects (Sangguniang Kabataan)
CREATE TABLE IF NOT EXISTS public.sk_projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  status TEXT DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'completed', 'planned', 'cancelled')),
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.sk_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view SK projects" ON public.sk_projects
  FOR SELECT USING (true);

CREATE POLICY "Staff can manage SK projects" ON public.sk_projects
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()::text AND role IN ('staff', 'official', 'admin')
    )
  );

-- ============================================================
-- Sample seed data (optional — remove if not needed)
-- ============================================================
INSERT INTO public.barangay_news (title, description) VALUES
  ('Barangay Sun Valley General Assembly', 'All residents are invited to attend the quarterly general assembly on April 5, 2026 at 9:00 AM in the Barangay Hall.'),
  ('Road Improvement Project Update', 'Phase 2 of the road improvement project along Maharlika Street is expected to be completed by end of March 2026.');

INSERT INTO public.community_projects (title, description, status) VALUES
  ('Covered Court Renovation', 'Full renovation of the barangay covered basketball court including new flooring and lighting.', 'ongoing'),
  ('Multi-Purpose Hall Upgrade', 'Upgrade of the multi-purpose hall with new audio-visual equipment and improved seating.', 'planned');

INSERT INTO public.sk_projects (title, description, status) VALUES
  ('Youth Leadership Training', 'Three-day leadership seminar for youth aged 15-24 in partnership with DILG.', 'ongoing'),
  ('Clean & Green Drive', 'Monthly community clean-up and tree planting initiative led by SK officers.', 'ongoing');
