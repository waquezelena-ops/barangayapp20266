import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as Speech from 'expo-speech';
import { supabase } from '@core/services/supabase';
import { toastService } from '@core/services/toastService';
import { KarmaService } from '@core/services/karmaService';
import { OfflineSyncService } from '@core/services/OfflineSyncService';

export function useHealthServices(profile: any, onComplete: () => void) {
  const [healthTab, setHealthTab] = useState<'services' | 'inventory' | 'history' | 'records'>('services');
  const [healthData, setHealthData] = useState({
    serviceType: 'Medical Consultation',
    date: '',
    time: '',
    notes: '',
  });
  const [prescriptionImage, setPrescriptionImage] = useState<string | null>(null);
  const [recordData, setRecordData] = useState({ name: '', type: 'Lab Result' });
  const [inventory, setInventory] = useState<any[]>([]);
  const [healthRecords, setHealthRecords] = useState<any[]>([]);
  const [loadingHealth, setLoadingHealth] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchHealthData = async () => {
    setLoadingHealth(true);
    try {
      const { data: inv } = await supabase.from('health_inventory').select('*').order('item_name');
      if (inv) setInventory(inv);
    } catch (e: any) {
      console.error("[Health] Fetch Error:", e.message);
    } finally {
      setLoadingHealth(false);
    }
  };

  const fetchHealthRecords = async () => {
    if (!profile) return;
    try {
      const { data, error } = await supabase.from('health_records').select('*').eq('residentid', profile.id).order('created_at', { ascending: false });
      if (!error && data) setHealthRecords(data);
    } catch (e) {
      console.error("Fetch records error:", e);
    }
  };

  const pickPrescription = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ 
      mediaTypes: 'images', 
      allowsEditing: true, 
      quality: 0.5 
    });
    if (!result.canceled) setPrescriptionImage(result.assets[0].uri);
  };

  const bookAppointment = async () => {
    if (!profile) return;
    if (!healthData.date || !healthData.time) { 
      toastService.show({ type: 'error', title: 'REQUIRED', message: 'Select date and time.' }); 
      return; 
    }
    setSubmitting(true);
    const requestData = { 
      residentid: profile.id, 
      service_type: healthData.serviceType, 
      date: healthData.date, 
      time: healthData.time, 
      notes: healthData.notes, 
      status: 'pending' 
    };
    try {
      const { error } = await supabase.from('health_appointments').insert(requestData);
      if (error) throw error;
      
      // Increment Karma
      if (profile?.id) await KarmaService.incrementKarma(profile.id, 5);

      toastService.show({ type: 'success', title: 'BOOKED', message: 'Appointment request sent.' });
      Speech.speak("Appointment booked successfully.");
      resetHealth();
      onComplete();
    } catch (e: any) {
      await OfflineSyncService.queueRequest('health_appointments', requestData);
      toastService.show({ type: 'info', title: 'OFFLINE', message: 'Appointment queued.' });
      resetHealth();
      onComplete();
    } finally { setSubmitting(false); }
  };

  const requestMedicine = async (item: any) => {
    if (!profile) return;
    setSubmitting(true);
    const requestData = { 
      residentid: profile.id, 
      item_id: item.id, 
      quantity: 1, 
      status: 'pending', 
      prescription_url: item.requires_prescription ? prescriptionImage : null 
    };
    try {
      const { error } = await supabase.from('health_medicine_requests').insert(requestData);
      if (error) throw error;

      // Increment Karma
      if (profile?.id) await KarmaService.incrementKarma(profile.id, 5);

      toastService.show({ type: 'success', title: 'REQUESTED', message: `Request for ${item.item_name} submitted.` });
      setPrescriptionImage(null);
      setHealthTab('history');
      onComplete();
    } catch (e: any) {
      await OfflineSyncService.queueRequest('health_medicine_requests', requestData);
      toastService.show({ type: 'info', title: 'OFFLINE', message: 'Medicine request queued.' });
      setHealthTab('history');
      onComplete();
    } finally { setSubmitting(false); }
  };

  const uploadHealthRecord = async () => {
    if (!profile || !prescriptionImage || !recordData.name) { 
      toastService.show({ type: 'error', title: 'MISSING INFO', message: "Provide name and document." }); 
      return; 
    }
    setSubmitting(true);
    const requestData = { 
      residentid: profile.id, 
      document_name: recordData.name, 
      document_type: recordData.type, 
      file_url: prescriptionImage 
    };
    try {
      const { error } = await supabase.from('health_records').insert(requestData);
      if (error) throw error;
      toastService.show({ type: 'success', title: 'UPLOADED', message: 'Record added.' });
      setPrescriptionImage(null);
      setRecordData({ name: '', type: 'Lab Result' });
      fetchHealthRecords();
    } catch (e: any) {
      await OfflineSyncService.queueRequest('health_records', requestData);
      toastService.show({ type: 'info', title: 'OFFLINE', message: 'Record queued.' });
      setPrescriptionImage(null);
      setRecordData({ name: '', type: 'Lab Result' });
      setHealthTab('records');
      onComplete();
    } finally { setSubmitting(false); }
  };

  const resetHealth = () => {
    setHealthData({ serviceType: 'Medical Consultation', date: '', time: '', notes: '' });
    setHealthTab('history');
  };

  return {
    healthTab, setHealthTab, healthData, setHealthData, prescriptionImage,
    setPrescriptionImage, recordData, setRecordData, inventory, healthRecords,
    loadingHealth, submitting, fetchHealthData, fetchHealthRecords,
    pickPrescription, bookAppointment, requestMedicine, uploadHealthRecord
  };
}
