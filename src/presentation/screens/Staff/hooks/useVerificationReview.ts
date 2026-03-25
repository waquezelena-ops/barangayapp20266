import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { supabase } from '@core/services/supabase';
import { OfflineSyncService } from '@core/services/OfflineSyncService';
import { messagingService } from '@core/services/MessagingService';
import { toastService } from '@core/services/toastService';

export function useVerificationReview(resident: any, onBack: () => void) {
  const [showDenyModal, setShowDenyModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [verificationData, setVerificationData] = useState<any>(null);

  useEffect(() => {
    fetchVerificationDetails();
  }, [resident]);

  const fetchVerificationDetails = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('verifications')
        .select('*')
        .eq('residentid', resident.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(); // Use maybeSingle to avoid 406 if no data
      
      if (data) setVerificationData(data);
    } catch (e) {
      console.error("[Staff] Fetch details failed:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!verificationData) return;
    setSubmitting(true);
    try {
      const { error: vError } = await supabase
        .from('verifications')
        .upsert({ 
          residentid: resident.id,
          status: 'approved',
          processed_at: new Date().toISOString(),
          extracted_details: verificationData.extracted_details,
          id_url: verificationData.id_url,
          selfie_url: verificationData.selfie_url,
          id_type: verificationData.id_type,
          bill_url: verificationData.bill_url
        }, { onConflict: 'residentid,status' });

      if (!vError) {
         await supabase.from('verifications').delete().eq('id', verificationData.id).neq('status', 'approved');
      }

      const { error: pError } = await supabase.from('profiles').update({ status: 'verified', karma: 100 }).eq('id', resident.id);
      
      if (vError || pError) throw new Error(vError?.message || pError?.message);

      await messagingService.sendVerificationUpdate(resident.mobilenumber || resident.phone_number || '09123456789', 'verified');
      Alert.alert("Success", "Resident verified successfully.");
      onBack();
    } catch (e: any) {
      console.error("[Staff] Approval failed:", e.message || e);
      await OfflineSyncService.queueRequest('verifications', { 
        residentid: resident.id, 
        status: 'approved',
        processed_at: new Date().toISOString(),
        id_type: verificationData?.id_type,
        extracted_details: verificationData?.extracted_details
      }, 'residentid,status');
      await OfflineSyncService.queueRequest('profiles', { id: resident.id, status: 'verified' });
      toastService.show({ type: 'info', title: 'Offline Mode', message: 'Verification approval queued.' });
      onBack();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeny = async () => {
    if (!rejectionReason || !verificationData) return;
    setSubmitting(true);
    try {
      const updatedDetails = {
        ...(verificationData.extracted_details || {}),
        rejection_reason: rejectionReason,
        rejected_at: new Date().toISOString()
      };

      const { error: vError } = await supabase
        .from('verifications')
        .upsert({ 
          residentid: resident.id,
          status: 'rejected',
          extracted_details: updatedDetails,
          processed_at: new Date().toISOString(),
          id_url: verificationData.id_url,
          selfie_url: verificationData.selfie_url,
          id_type: verificationData.id_type,
          bill_url: verificationData.bill_url
        }, { onConflict: 'residentid,status' });

      if (!vError) {
         await supabase.from('verifications').delete().eq('id', verificationData.id).neq('status', 'rejected');
      }
      
      const { error: pError } = await supabase.from('profiles').update({ status: 'unverified' }).eq('id', resident.id);
      
      if (vError || pError) throw new Error(vError?.message || pError?.message);

      await messagingService.sendVerificationUpdate(resident.mobilenumber || resident.phone_number || '09123456789', 'rejected');
      Alert.alert("Success", "Verification rejected.");
      onBack();
    } catch (e: any) {
      console.error("[Staff] Rejection failed:", e.message || e);
      const updatedDetails = {
        ...(verificationData?.extracted_details || {}),
        rejection_reason: rejectionReason,
        rejected_at: new Date().toISOString()
      };
      await OfflineSyncService.queueRequest('verifications', { 
        residentid: resident.id, 
        status: 'rejected',
        extracted_details: updatedDetails,
        processed_at: new Date().toISOString()
      }, 'residentid,status');
      await OfflineSyncService.queueRequest('profiles', { id: resident.id, status: 'unverified' });
      toastService.show({ type: 'info', title: 'Offline Mode', message: 'Rejection queued.' });
      onBack();
    } finally {
      setSubmitting(false);
      setShowDenyModal(false);
    }
  };

  return {
    showDenyModal, setShowDenyModal, rejectionReason, setRejectionReason,
    submitting, loading, verificationData,
    fetchVerificationDetails, handleApprove, handleDeny
  };
}
