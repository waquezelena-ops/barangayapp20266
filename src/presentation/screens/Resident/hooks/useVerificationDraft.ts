import { useState, useEffect } from 'react';
import { supabase } from '@core/services/supabase';
import { OfflineSyncService } from '@core/services/OfflineSyncService';
import { toastService } from '@core/services/toastService';

export function useVerificationDraft(profile: any, idType: string, idFile: any, billFile: any, selfieFile: any, extractedDetails: any) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadingDraft, setLoadingDraft] = useState(true);
  const [currentStatus, setCurrentStatus] = useState<'none' | 'pending' | 'verified' | 'rejected'>('none');
  const [verificationResult, setVerificationResult] = useState<any>(null);

  const loadDraft = async (onLoad: (data: any) => void) => {
    if (!profile) return;
    setLoadingDraft(true);
    
    if (profile.status === 'verified') {
      setCurrentStatus('verified');
      setLoadingDraft(false);
      return;
    }

    try {
      const { data } = await supabase
        .from('verifications')
        .select('*')
        .eq('residentid', profile.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        setVerificationResult(data);
        setActiveId(data.id);
        if (data.status === 'pending') setCurrentStatus('pending');
        else if (data.status === 'approved') setCurrentStatus('verified');
        else if (data.status === 'rejected') setCurrentStatus('rejected');
        else if (data.status === 'draft') {
          onLoad(data);
        }
      }
    } catch (e) {
      console.error("Draft load error:", e);
    } finally {
      setLoadingDraft(false);
    }
  };

  const saveDraft = async (step: number, updateProgress: (n: number) => void) => {
    if (!profile) return;
    const draftData = {
      id: activeId || undefined,
      residentid: profile.id,
      id_type: idType,
      id_url: idFile ? 'draft' : null,
      bill_url: billFile ? 'draft' : null,
      selfie_url: selfieFile ? 'draft' : null,
      extracted_details: extractedDetails,
      status: 'draft',
      updated_at: new Date().toISOString()
    };

    try {
      const { error } = await supabase
        .from('verifications')
        .upsert(draftData, { onConflict: 'residentid,status' });
      if (error) throw error;
      toastService.show({ type: 'success', title: 'Draft Saved', message: 'Your progress has been saved.' });
    } catch (e) {
      OfflineSyncService.queueRequest('verifications', draftData, 'residentid,status');
    }
    updateProgress(step);
  };

  return { loadDraft, saveDraft, activeId, setActiveId, loadingDraft, currentStatus, setCurrentStatus, verificationResult };
}
