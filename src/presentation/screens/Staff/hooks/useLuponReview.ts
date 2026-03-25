import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { supabase } from '@core/services/supabase';
import { messagingService } from '@core/services/MessagingService';
import { OfflineSyncService } from '@core/services/OfflineSyncService';
import { toastService } from '@core/services/toastService';

export function useLuponReview(complaint: any, onBack: () => void) {
  const [submitting, setSubmitting] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [mediationDate, setMediationDate] = useState(complaint.hearing_date || '');
  const [mediationTime, setMediationTime] = useState(complaint.hearing_time || '10:00 AM');
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [complainant, setComplainant] = useState<any>(null);
  const [respondent, setRespondent] = useState<any>(null);

  useEffect(() => {
    fetchProfiles();
  }, [complaint]);

  const fetchProfiles = async () => {
    try {
      // Complainant
      const { data: comp } = await supabase.from('profiles').select('*').eq('id', complaint.complainant_id).single();
      if (comp) setComplainant(comp);

      // Respondent (if registered)
      if (complaint.respondent_id) {
        const { data: resp } = await supabase.from('profiles').select('*').eq('id', complaint.respondent_id).single();
        if (resp) setRespondent(resp);
      }
    } catch (e) {
      console.error("[Staff] Fetch profiles failed:", e);
    }
  };

  const handleUpdateStatus = async (status: string, extra: any = {}) => {
    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('lupon_complaints')
        .update({ status, ...extra })
        .eq('id', complaint.id);

      if (error) throw error;
      
      if (status === 'scheduled') {
        const date = extra.hearing_date;
        const time = extra.hearing_time;
        
        // Notify Complainant
        const compPhone = complainant?.mobilenumber || complainant?.phone_number;
        if (compPhone) {
          await messagingService.sendMediationNotice(compPhone, complaint.nature_of_complaint, date, time);
        }
        // Notify Respondent
        const respPhone = respondent?.mobilenumber || respondent?.phone_number;
        if (respPhone) {
          await messagingService.sendMediationNotice(respPhone, complaint.nature_of_complaint, date, time);
        }
      }

      Alert.alert('Success', `Case marked as ${status}.`);
      onBack();
    } catch (e) {
      console.log("[Staff] Lupon update failed, queuing...");
      const queued = await OfflineSyncService.queueRequest('lupon_complaints', { 
        id: complaint.id, 
        status, 
        ...extra 
      });
      if (queued) {
        toastService.show({ type: 'info', title: 'Offline Mode', message: 'Case update queued locally.' });
        onBack();
      } else {
        Alert.alert('Error', 'Failed to update case.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSchedule = () => {
    if (!mediationDate) return;
    handleUpdateStatus('scheduled', { 
      hearing_date: mediationDate, 
      hearing_time: mediationTime 
    });
    setShowScheduleModal(false);
  };

  const handleResolve = () => {
    handleUpdateStatus('resolved', { resolution_notes: resolutionNotes });
    setShowResolveModal(false);
  };

  return {
    submitting, showScheduleModal, setShowScheduleModal,
    mediationDate, setMediationDate, mediationTime, setMediationTime,
    showResolveModal, setShowResolveModal, resolutionNotes, setResolutionNotes,
    complainant, respondent,
    handleUpdateStatus, handleSchedule, handleResolve
  };
}
