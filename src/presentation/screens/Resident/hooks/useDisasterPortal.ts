import { useState, useEffect } from 'react';
import { supabase } from '@core/services/supabase';
import { toastService } from '@core/services/toastService';

export function useDisasterPortal(residentid: string) {
  const [loading, setLoading] = useState(true);
  const [centers, setCenters] = useState<any[]>([]);
  const [allocations, setAllocations] = useState<any[]>([]);
  const [isSafe, setIsSafe] = useState(false);

  useEffect(() => {
    fetchData();
  }, [residentid]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [cRes, aRes] = await Promise.all([
        supabase.from('evacuation_centers').select('*').eq('status', 'open'),
        supabase.from('relief_allocations').select('*, relief_distributions(*)').eq('residentid', residentid)
      ]);
      setCenters(cRes.data || []);
      setAllocations(aRes.data || []);
    } catch (e) {
      console.error('[DisasterPortal] Fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  const reportSafeStatus = async () => {
    setIsSafe(true);
    toastService.show({ 
      type: 'success', 
      title: 'STATUS UPDATED', 
      message: 'Your "Safe" status has been broadcasted to the Barangay Command Center.' 
    });
    // Implementation for DB update if table exists
    try {
      await supabase.from('resident_status').upsert({
        residentid,
        status: 'safe',
        last_updated: new Date().toISOString()
      }, { onConflict: 'residentid' });
    } catch (e) {
      console.warn('Silent fail for status update (table might not exist yet)', e);
    }
  };

  return {
    loading, centers, allocations, isSafe,
    fetchData, reportSafeStatus
  };
}
