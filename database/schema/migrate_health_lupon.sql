-- BARANGAY HUB: HEALTH & LUPON ENHANCEMENT (PHASE 12)

---------------------------------------------------------
-- 1. HEALTH CENTER INVENTORY
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.health_inventory (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  item_name TEXT NOT NULL,
  category TEXT CHECK (category IN ('Medicines', 'Equipment', 'PPE', 'Vaccines')),
  quantity INTEGER DEFAULT 0,
  min_stock INTEGER DEFAULT 10,
  unit TEXT DEFAULT 'units', -- e.g. tablets, boxes, pieces
  location TEXT, -- e.g. Shelf A-1, Room 2
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Initial Data for demonstration
INSERT INTO public.health_inventory (item_name, category, quantity, min_stock, unit, location)
VALUES 
('Paracetamol 500mg', 'Medicines', 150, 50, 'Tablets', 'Shelf A-1'),
('Amoxicillin 500mg', 'Medicines', 80, 20, 'Tablets', 'Shelf A-2'),
('Surgical Masks', 'PPE', 500, 100, 'Pieces', 'General Supply'),
('Digital Thermometer', 'Equipment', 12, 5, 'Units', 'Room 2')
ON CONFLICT DO NOTHING;

---------------------------------------------------------
-- 2. HEALTH APPOINTMENTS
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.health_appointments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  resident_id TEXT NOT NULL, -- Custom profile ID
  service_type TEXT NOT NULL, -- e.g. Routine Check-up, Vaccination, Dental
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'no_show')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

---------------------------------------------------------
-- 3. HEALTH MEDICINE REQUESTS
---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.health_medicine_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  resident_id TEXT NOT NULL,
  item_id UUID REFERENCES public.health_inventory(id),
  quantity INTEGER NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'ready_for_pickup', 'released', 'rejected')),
  prescription_url TEXT, -- Proof of prescription if needed
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

---------------------------------------------------------
-- 4. LUPON COMPLAINTS ENHANCEMENT
---------------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'lupon_complaints' AND column_name = 'incident_date') THEN
        ALTER TABLE public.lupon_complaints ADD COLUMN incident_date DATE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'lupon_complaints' AND column_name = 'incident_time') THEN
        ALTER TABLE public.lupon_complaints ADD COLUMN incident_time TIME;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'lupon_complaints' AND column_name = 'respondent_address') THEN
        ALTER TABLE public.lupon_complaints ADD COLUMN respondent_address TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'lupon_complaints' AND column_name = 'evidence_urls') THEN
        ALTER TABLE public.lupon_complaints ADD COLUMN evidence_urls JSONB DEFAULT '[]'::jsonb;
    END IF;
END $$;

---------------------------------------------------------
-- 5. PERMISSIVE SECURITY (Align with current model)
---------------------------------------------------------
ALTER TABLE public.health_inventory DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_appointments DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_medicine_requests DISABLE ROW LEVEL SECURITY;
