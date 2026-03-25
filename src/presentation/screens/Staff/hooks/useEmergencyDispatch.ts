import { useState, useEffect } from 'react';
import { Alert, Vibration } from 'react-native';
import { supabase } from '@core/services/supabase';

export const useEmergencyDispatch = () => {
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<any | null>(null);
  const [incidentLogs, setIncidentLogs] = useState<any[]>([]);
  const [activeResponders, setActiveResponders] = useState<any[]>([
    { id: '1', name: 'Officer Reyes', status: 'In Field', distance: '120m' },
    { id: '2', name: 'Medic Santos', status: 'En Route', distance: '450m' }
  ]);

  const fetchData = async () => {
    try {
      const { data } = await supabase
        .from('sos_alerts')
        .select('*, profiles(fullName, mobile)')
        .order('created_at', { ascending: false });
      
      const formatted = data || [];
      setAlerts(formatted);
      if (formatted.length > 0 && !selectedAlert) {
        setSelectedAlert(formatted.find(a => a.status !== 'resolved') || formatted[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchIncidentLogs = async (sosId: string) => {
    const { data } = await supabase
      .from('sos_incident_logs')
      .select('*')
      .eq('sos_id', sosId)
      .order('created_at', { ascending: true });
    setIncidentLogs(data || []);
  };

  const handleNewAlert = (alert: any) => {
    Vibration.vibrate([0, 500, 200, 500]);
    Alert.alert(
      "🚨 NEW SOS ALERT", 
      `New ${alert.category?.toUpperCase() || 'EMERGENCY'} from ${alert.profiles?.fullName || 'Resident'}. Check map immediately!`
    );
  };

  useEffect(() => {
    fetchData();
    
    const channel = supabase
      .channel('sos_alerts_realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'sos_alerts' }, (payload) => {
        handleNewAlert(payload.new);
        fetchData();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'sos_alerts' }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (selectedAlert) {
      fetchIncidentLogs(selectedAlert.id);
    }
  }, [selectedAlert?.id]);

  const handleDispatch = async (id: string) => {
    const { error } = await supabase
      .from('sos_alerts')
      .update({ status: 'acknowledged' })
      .eq('id', id);
    
    if (!error) {
      Vibration.vibrate([0, 100]);
      await supabase.from('sos_incident_logs').insert({
        sos_id: id,
        action: 'acknowledged',
        notes: 'Command Center acknowledged the distress signal.'
      });
      fetchData();
      Alert.alert('Acknowledged', 'Incident has been acknowledged. Responders informed.');
    }
  };

  const handleDispatchTeam = async (id: string) => {
    const { error } = await supabase
      .from('sos_alerts')
      .update({ status: 'dispatched' })
      .eq('id', id);
    
    if (!error) {
      Vibration.vibrate([0, 200, 100, 200]);
      await supabase.from('sos_incident_logs').insert({
        sos_id: id,
        action: 'en_route',
        notes: 'Rapid Response Team Alpha dispatched to location.'
      });
      fetchData();
      Alert.alert('Dispatched', 'Dispatch team has been alerted.');
    }
  };

  const handleResolve = async (id: string) => {
    const { error } = await supabase
      .from('sos_alerts')
      .update({ status: 'resolved' })
      .eq('id', id);
    
    if (!error) {
      Vibration.vibrate([0, 50, 50, 50]);
      await supabase.from('sos_incident_logs').insert({
        sos_id: id,
        action: 'resolved',
        notes: 'Emergency situation resolved and neutralized.'
      });
      fetchData();
      Alert.alert('Resolved', 'Emergency incident marked as resolved.');
    }
  };

  return {
    loading,
    alerts,
    selectedAlert,
    setSelectedAlert,
    incidentLogs,
    activeResponders,
    handleDispatch,
    handleDispatchTeam,
    handleResolve,
    fetchData
  };
};
