import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@core/services/supabase';
import { toastService } from '@core/services/toastService';

export function useDisasterCenter() {
  const [loading, setLoading] = useState(true);
  const [centers, setCenters] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'centers' | 'relief'>('centers');
  const [showAddCenterModal, setShowAddCenterModal] = useState(false);

  useEffect(() => {
    fetchData();
    
    // Subscribe to real-time updates
    const channel = supabase
      .channel('disaster_updates_staff')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'evacuation_centers' }, () => fetchData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'relief_distributions' }, () => fetchData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchData = async () => {
    try {
      const [cRes, eRes] = await Promise.all([
        supabase.from('evacuation_centers').select('*').order('name'),
        supabase.from('relief_distributions').select('*').order('date', { ascending: false })
      ]);
      setCenters(cRes.data || []);
      setEvents(eRes.data || []);
    } catch (e) {
      console.error("[Staff] Disaster fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  const updateOccupancy = async (id: string, current: number, delta: number) => {
    const newVal = Math.max(0, current + delta);
    const { error } = await supabase
      .from('evacuation_centers')
      .update({ 
        current_occupancy: newVal,
        status: newVal >= 100 ? 'full' : 'open' 
      })
      .eq('id', id);
    
    if (error) toastService.show({ type: 'error', title: 'UPDATE FAILED', message: error.message });
  };

  const stats = useMemo(() => {
    const totalCap = centers.reduce((acc, c) => acc + (c.capacity || 0), 0);
    const totalOcc = centers.reduce((acc, c) => acc + (c.current_occupancy || 0), 0);
    return {
      totalCap,
      totalOcc,
      activeEvents: events.filter(e => e.status === 'ongoing').length,
      openCenters: centers.filter(c => c.status === 'open').length
    };
  }, [centers, events]);

  return {
    loading, centers, events, activeTab, setActiveTab,
    showAddCenterModal, setShowAddCenterModal,
    stats, fetchData, updateOccupancy
  };
}
