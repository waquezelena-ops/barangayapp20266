-- SOS Incident Logs Table for Audit & Lifecycle Tracking
CREATE TABLE IF NOT EXISTS public.sos_incident_logs (
    id TEXT PRIMARY KEY,
    sos_id TEXT REFERENCES public.sos_alerts(id) ON DELETE CASCADE,
    staff_id TEXT,
    action TEXT NOT NULL, -- 'triggered', 'acknowledged', 'en_route', 'arrived', 'resolved'
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.sos_incident_logs ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Staff can view all incident logs" 
    ON public.sos_incident_logs FOR SELECT 
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid()::text AND role IN ('staff', 'admin')));

CREATE POLICY "Staff can insert incident logs" 
    ON public.sos_incident_logs FOR INSERT 
    WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid()::text AND role IN ('staff', 'admin')));

CREATE POLICY "Residents can view logs for their own SOS" 
    ON public.sos_incident_logs FOR SELECT 
    USING (EXISTS (SELECT 1 FROM sos_alerts WHERE id = sos_id AND residentid = auth.uid()::text));

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_sos_logs_sos_id ON public.sos_incident_logs(sos_id);
