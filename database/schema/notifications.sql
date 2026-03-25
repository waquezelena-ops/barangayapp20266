CREATE TABLE IF NOT EXISTS public.notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.profiles(id) DEFAULT NULL, -- NULL for global/system-wide
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  type TEXT NOT NULL,
  priority TEXT DEFAULT 'normal',
  is_read BOOLEAN DEFAULT false,
  metadata JSONB DEFAULT '{}'::jsonb,
  role TEXT NOT NULL DEFAULT 'resident',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies

-- Residents can only view their own notifications
CREATE POLICY "Residents can view own notifications" ON public.notifications
  FOR SELECT USING (
    auth.uid()::text = user_id AND role = 'resident'
  );

CREATE POLICY "Staff can view staff notifications" ON public.notifications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid()::text AND role IN ('staff', 'official', 'admin')
    ) AND role = 'staff'
  );

CREATE POLICY "Residents can update own notifications" ON public.notifications
  FOR UPDATE USING (
    auth.uid()::text = user_id AND role = 'resident'
  ) WITH CHECK (
    auth.uid()::text = user_id AND role = 'resident'
  );

-- Staff can update staff notification read status
CREATE POLICY "Staff can update staff notifications" ON public.notifications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid()::text AND role IN ('staff', 'official', 'admin')
    ) AND role = 'staff'
  ) WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid()::text AND role IN ('staff', 'official', 'admin')
    ) AND role = 'staff'
  );

-- 4. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_role ON public.notifications(user_id, role);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);
