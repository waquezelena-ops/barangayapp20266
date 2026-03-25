CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  full_name TEXT,
  first_name TEXT,
  last_name TEXT,
  role TEXT DEFAULT 'resident',
  status TEXT DEFAULT 'unverified',
  address JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.documents (
  id TEXT PRIMARY KEY,
  residentid TEXT REFERENCES public.profiles(id),
  type TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.sos_alerts (
  id TEXT PRIMARY KEY,
  residentid TEXT REFERENCES public.profiles(id),
  category TEXT NOT NULL,
  location JSONB,
  location_address TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.inventory (
  id TEXT PRIMARY KEY,
  item_name TEXT NOT NULL,
  category TEXT,
  quantity INTEGER DEFAULT 0,
  min_stock_level INTEGER DEFAULT 10,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sos_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update own profile." ON public.profiles;
CREATE POLICY "Users can update own profile." ON public.profiles FOR UPDATE USING (auth.uid()::text = id);

DROP POLICY IF EXISTS "Residents can view own documents." ON public.documents;
CREATE POLICY "Residents can view own documents." ON public.documents FOR SELECT USING (auth.uid()::text = residentid);

DROP POLICY IF EXISTS "Staff can view and update all documents." ON public.documents;
CREATE POLICY "Staff can view and update all documents." ON public.documents FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid()::text AND role IN ('staff', 'official', 'admin'))
);

DROP POLICY IF EXISTS "SOS Alerts viewable by staff and creator." ON public.sos_alerts;
CREATE POLICY "SOS Alerts viewable by staff and creator." ON public.sos_alerts FOR SELECT USING (
    auth.uid()::text = resident_id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid()::text AND role IN ('staff', 'official', 'admin'))
);
