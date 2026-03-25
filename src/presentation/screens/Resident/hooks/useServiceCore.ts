import { useState, useEffect, useRef } from 'react';
import { Animated, Alert } from 'react-native';
import { supabase } from '@core/services/supabase';
import { toastService } from '@core/services/toastService';
import { OfflineSyncService } from '@core/services/OfflineSyncService';

export function useServiceCore(profile: any, mode: string) {
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [history, setHistory] = useState<any[]>([]);
  const [luponHistory, setLuponHistory] = useState<any[]>([]);
  const [healthHistory, setHealthHistory] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [queuedItems, setQueuedItems] = useState<any[]>([]);
  const [stuckItems, setStuckItems] = useState<any[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [occupiedSlots, setOccupiedSlots] = useState(0);
  const [dailyTotal, setDailyTotal] = useState(0);
  
  const [modalAnim] = useState(new Animated.Value(0));
  const statusPulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(statusPulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
        Animated.timing(statusPulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ])
    ).start();
  }, []);

  const animateModal = (visible: boolean) => {
    if (visible) {
      modalAnim.setValue(0);
      Animated.spring(modalAnim, { toValue: 1, useNativeDriver: true, tension: 100, friction: 12 }).start();
    } else {
      Animated.timing(modalAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    }
  };

  const fetchConfig = async () => {
    setLoadingConfig(true);
    try {
      const { data } = await supabase.from('barangay_configurations').select('*').single();
      if (data) setConfig(data);
    } catch (e) {
      console.error("Config fetch error:", e);
    } finally {
      setLoadingConfig(false);
    }
  };

  const checkAndSync = async () => {
    const queue = await OfflineSyncService.getQueue();
    if (queue.length > 0) {
      setSyncing(true);
      const result = await OfflineSyncService.syncQueue();
      if (result.count > 0) {
        toastService.show({ type: 'success', title: 'SYNC COMPLETE', message: `${result.count} offline requests have been uploaded.` });
      }
      setSyncing(false);
    }
  };

  const fetchAllHistory = async () => {
    if (!profile) return;
    setLoadingHistory(true);
    try {
      if (mode === 'documents') {
        const { data } = await supabase.from('documents').select('*').eq('residentid', profile.id).order('created_at', { ascending: false });
        setHistory(data || []);
      } else if (mode === 'lupon') {
        const { data } = await supabase.from('lupon_complaints').select('*').or(`complainant_id.eq.${profile.id},respondent_id.eq.${profile.id}`).order('created_at', { ascending: false });
        setLuponHistory(data || []);
      } else if (mode === 'health') {
        const [appts, reqs] = await Promise.all([
          supabase.from('health_appointments').select('*').eq('residentid', profile.id).order('created_at', { ascending: false }),
          supabase.from('health_medicine_requests').select('*, health_inventory(item_name)').eq('residentid', profile.id).order('created_at', { ascending: false })
        ]);
        const combined = [
          ...(appts.data || []).map(a => ({ ...a, type: 'Appointment', name: a.service_type })),
          ...(reqs.data || []).map(r => ({ ...r, type: 'Medicine', name: r.health_inventory?.item_name || 'Medicine Request' }))
        ].sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setHealthHistory(combined);
      }
      await loadQueue();
    } catch (e) {
      console.error("History fetch error:", e);
    } finally {
      setLoadingHistory(false);
    }
  };

  const loadQueue = async () => {
    const queue = await OfflineSyncService.getQueue();
    let filtered: any[] = [];
    if (mode === 'documents') filtered = queue.filter(q => q.table === 'documents').map(q => ({ ...q.data, queuedAt: q.queuedAt, isOffline: true }));
    else if (mode === 'lupon') filtered = queue.filter(q => q.table === 'lupon_complaints').map(q => ({ ...q.data, queuedAt: q.queuedAt, isOffline: true }));
    else if (mode === 'health') filtered = queue.filter(q => ['health_appointments', 'health_medicine_requests', 'health_records'].includes(q.table)).map(q => ({ ...q.data, queuedAt: q.queuedAt, isOffline: true }));
    setQueuedItems(filtered);
    const stuck = await OfflineSyncService.getStuckItems();
    setStuckItems(stuck);
  };

  const handleCancelRequest = async (id: string) => {
    Alert.alert("Cancel Request", "Are you sure?", [
        { text: "No", style: "cancel" },
        { text: "Yes", style: "destructive", onPress: async () => {
            try {
              const { error } = await supabase.from('documents').update({ status: 'cancelled' }).eq('id', id);
              if (error) throw error;
              toastService.show({ type: 'success', title: 'CANCELLED', message: 'Request cancelled.' });
              fetchAllHistory();
            } catch (e: any) { toastService.show({ type: 'error', title: 'FAILED', message: e.message }); }
          }
        }
    ]);
  };

  const handleClearSyncQueue = async () => {
    Alert.alert("Clear Queue", "Are you sure?", [
        { text: "Cancel", style: "cancel" },
        { text: "Clear All", style: "destructive", onPress: async () => {
            await OfflineSyncService.clearQueue();
            toastService.show({ type: 'success', title: 'CLEARED', message: 'Queue removed.' });
            fetchAllHistory();
          }
        }
    ]);
  };

  return {
    loadingHistory, loadingConfig, history, luponHistory, healthHistory, config, 
    queuedItems, stuckItems, syncing, modalAnim, statusPulseAnim, 
    occupiedSlots, dailyTotal,
    animateModal, fetchConfig, checkAndSync, fetchAllHistory, 
    handleCancelRequest, handleClearSyncQueue
  };
}
