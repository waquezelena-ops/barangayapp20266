import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@core/services/supabase';
import { toastService } from '@core/services/toastService';
import { KarmaService } from '@core/services/karmaService';
import { OfflineSyncService } from '@core/services/OfflineSyncService';
import { messagingService } from '@core/services/MessagingService';

export function useLuponMediation(profile: any, onComplete: () => void) {
  const [luponTab, setLuponTab] = useState<'apply' | 'history'>('apply');
  const [luponStep, setLuponStep] = useState(0);
  const [luponData, setLuponData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    suffix: '',
    nature: 'Neighborhood Dispute',
    statement: '',
    incidentDate: '',
    incidentTime: '',
    respondentAddress: '',
  });
  const [luponEvidence, setLuponEvidence] = useState<string[]>([]);
  const [taggedRespondent, setTaggedRespondent] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showLuponConfirmModal, setShowLuponConfirmModal] = useState(false);

  const handleTagRespondent = async () => {
    if (!luponData.firstName || !luponData.lastName) return;
    try {
      const { data } = await supabase
        .from('profiles')
        .select('id, fullname, mobilenumber')
        .ilike('fullname', `%${luponData.firstName}%`)
        .ilike('fullname', `%${luponData.lastName}%`)
        .limit(1)
        .maybeSingle();
      
      if (data) {
        setTaggedRespondent(data);
        toastService.show({ type: 'success', title: 'RESIDENT IDENTIFIED', message: `${data.fullname} is a registered member.` });
      } else setTaggedRespondent(null);
    } catch (e) {
      console.error("[Lupon] Tagging error:", e);
    }
  };

  const pickEvidence = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ 
      mediaTypes: 'images', 
      allowsMultipleSelection: true, 
      quality: 0.5 
    });
    if (!result.canceled) setLuponEvidence(prev => [...prev, ...result.assets.map(a => a.uri)]);
  };

  const handleLuponSubmit = async () => {
    if (!profile) return;
    if (!luponData.firstName || !luponData.lastName || !luponData.statement || !luponData.nature || !luponData.respondentAddress) {
      toastService.show({ type: 'error', title: 'FIELDS REQUIRED', message: 'Please fill up all required fields.' });
      return;
    }
    setSubmitting(true);
    const fullName = `${luponData.firstName} ${luponData.middleName ? luponData.middleName + ' ' : ''}${luponData.lastName}${luponData.suffix ? ' ' + luponData.suffix : ''}`.trim();
    
    const requestData = {
      complainant_id: profile.id, 
      respondent_name: fullName, 
      respondent_id: taggedRespondent?.id || null,
      res_first_name: luponData.firstName, 
      res_middle_name: luponData.middleName, 
      res_last_name: luponData.lastName, 
      res_suffix: luponData.suffix,
      nature_of_complaint: luponData.nature, 
      statement: luponData.statement, 
      incident_date: luponData.incidentDate || null, 
      incident_time: luponData.incidentTime || null,
      respondent_address: luponData.respondentAddress, 
      evidence_urls: luponEvidence, 
      status: 'filed'
    };

    try {
      const { error } = await supabase.from('lupon_complaints').insert(requestData);
      if (!error) {
        if (taggedRespondent?.mobilenumber) {
          messagingService.sendLuponNotice(taggedRespondent.mobilenumber, 'NEW', 'Awaiting Schedule');
        }
        
        // Increment Karma
        if (profile?.id) await KarmaService.incrementKarma(profile.id, 15);

        toastService.show({ type: 'success', title: 'FILED', message: 'Complaint successfully logged.' });
        resetLupon();
        onComplete();
      } else throw error;
    } catch (e: any) {
      await OfflineSyncService.queueRequest('lupon_complaints', requestData);
      toastService.show({ type: 'info', title: 'OFFLINE', message: 'Complaint queued.' });
      resetLupon();
      onComplete();
    } finally { setSubmitting(false); }
  };

  const resetLupon = () => {
    setLuponData({ 
      firstName: '', middleName: '', lastName: '', suffix: '', 
      nature: 'Neighborhood Dispute', statement: '', 
      incidentDate: '', incidentTime: '', respondentAddress: '' 
    });
    setLuponEvidence([]);
    setTaggedRespondent(null);
    setLuponStep(0);
    setShowLuponConfirmModal(false);
    setLuponTab('history');
  };

  return {
    luponTab, setLuponTab, luponStep, setLuponStep, luponData, setLuponData,
    luponEvidence, setLuponEvidence, taggedRespondent, pickEvidence,
    handleTagRespondent, handleLuponSubmit, submitting,
    showLuponConfirmModal, setShowLuponConfirmModal
  };
}
