import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { supabase } from '@core/services/supabase';
import { messagingService } from '@core/services/MessagingService';
import { OfflineSyncService } from '@core/services/OfflineSyncService';
import { toastService } from '@core/services/toastService';

export function useDocumentReview(item: any, onBack: () => void) {
  const [submitting, setSubmitting] = useState(false);
  const [showDenyModal, setShowDenyModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [note, setNote] = useState('');

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('documents')
        .update({ 
          status: 'ready', 
          processed_at: new Date().toISOString(),
          staff_note: note 
        })
        .eq('id', item.id);
      
      if (error) throw error;

      await messagingService.sendDocumentStatusUpdate(
        item.profiles?.mobilenumber || '09123456789', 
        item.document_type, 
        'ready'
      );
      
      Alert.alert("Success", "Document marked as Ready for Pickup.");
      onBack();
    } catch (e: any) {
      console.error("[Staff] Document approval failed:", e);
      await OfflineSyncService.queueRequest('document_requests', { 
        id: item.id, 
        status: 'ready',
        staff_note: note
      });
      toastService.show({ type: 'info', title: 'Offline Mode', message: 'Approval queued.' });
      onBack();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeny = async () => {
    if (!rejectionReason) return;
    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('documents')
        .update({ 
          status: 'rejected', 
          rejection_reason: rejectionReason,
          processed_at: new Date().toISOString()
        })
        .eq('id', item.id);
      
      if (error) throw error;

      await messagingService.sendDocumentStatusUpdate(
        item.profiles?.mobilenumber || '09123456789', 
        item.document_type, 
        'rejected'
      );
      
      Alert.alert("Success", "Application rejected.");
      onBack();
    } catch (e: any) {
      console.error("[Staff] Document rejection failed:", e);
      await OfflineSyncService.queueRequest('document_requests', { 
        id: item.id, 
        status: 'rejected',
        rejection_reason: rejectionReason
      });
      toastService.show({ type: 'info', title: 'Offline Mode', message: 'Rejection queued.' });
      onBack();
    } finally {
      setSubmitting(false);
      setShowDenyModal(false);
    }
  };

  const handleComplete = async () => {
    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('documents')
        .update({ status: 'completed', completed_at: new Date().toISOString() })
        .eq('id', item.id);
      
      if (error) throw error;
      Alert.alert("Success", "Transaction completed.");
      onBack();
    } catch (e) {
      await OfflineSyncService.queueRequest('document_requests', { id: item.id, status: 'completed' });
      onBack();
    } finally {
      setSubmitting(false);
    }
  };

  return {
    submitting, showDenyModal, setShowDenyModal, rejectionReason, setRejectionReason, note, setNote,
    handleApprove, handleDeny, handleComplete
  };
}
