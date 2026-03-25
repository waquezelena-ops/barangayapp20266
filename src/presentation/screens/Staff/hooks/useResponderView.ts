import { useState, useEffect } from 'react';
import { Vibration, Alert } from 'react-native';
import { supabase } from '@core/services/supabase';

export function useResponderView(onBack?: () => void) {
  const [activeAlert, setActiveAlert] = useState<any | null>(null);
  const [resident, setResident] = useState<any | null>(null);
  const [status, setStatus] = useState<string>('active');
  const [loading, setLoading] = useState(true);
  const [incidentLogs, setIncidentLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchActiveIncident();
    
    const channel = supabase
      .channel('responder_sos_sync_staff')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sos_alerts' }, () => {
        fetchActiveIncident();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (activeAlert) {
      fetchIncidentLogs(activeAlert.id);
    }
  }, [activeAlert]);

  const fetchIncidentLogs = async (sosId: string) => {
    const { data } = await supabase
      .from('sos_incident_logs')
      .select('*')
      .eq('sos_id', sosId)
      .order('created_at', { ascending: true });
    setIncidentLogs(data || []);
  };

  const fetchActiveIncident = async () => {
    try {
      const { data } = await supabase
        .from('sos_alerts')
        .select('*, profiles(*)')
        .or('status.eq.active,status.eq.acknowledged')
        .limit(1)
        .single();
      
      if (data) {
        setActiveAlert(data);
        setResident(data.profiles);
        setStatus(data.status);
      } else {
        setActiveAlert(null);
        setResident(null);
      }
    } catch (e) {
      console.error("[Staff] Active incident fetch failed:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleArrived = async () => {
    if (!activeAlert) return;
    const { error } = await supabase
      .from('sos_alerts')
      .update({ status: 'acknowledged', responder_notes: 'Responder has arrived on scene.' })
      .eq('id', activeAlert.id);
    
    if (!error) {
      Vibration.vibrate([0, 100]);
      await supabase.from('sos_incident_logs').insert({
        sos_id: activeAlert.id,
        action: 'arrived',
        notes: 'Responder has reached the target location.'
      });
      setStatus('acknowledged');
      Alert.alert('Status Updated', 'Dispatch has been notified of your arrival.');
      fetchActiveIncident();
    }
  };

  const handleResolve = async () => {
    if (!activeAlert) return;
    const { error } = await supabase
      .from('sos_alerts')
      .update({ status: 'resolved' })
      .eq('id', activeAlert.id);
    
    if (!error) {
      Vibration.vibrate([0, 50, 50, 50]);
      await supabase.from('sos_incident_logs').insert({
        sos_id: activeAlert.id,
        action: 'resolved',
        notes: 'Incident neutralized. Responder clear for next dispatch.'
      });
      setStatus('resolved');
      Alert.alert('Incident Resolved', 'Case closed. Returning to standby.');
      if (onBack) onBack();
    }
  };

  return {
    activeAlert, resident, status, loading, incidentLogs,
    handleArrived, handleResolve
  };
}
