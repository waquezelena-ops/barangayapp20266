import { useState } from 'react';
import { supabase } from '@core/services/supabase';
import { toastService } from '@core/services/toastService';
import { OfflineSyncService } from '@core/services/OfflineSyncService';
import { NotificationService } from '@core/services/NotificationService';
import { AudioService } from '@core/services/AudioService';

export function useVerificationSubmission(profile: any) {
  const [submitting, setSubmitting] = useState(false);

  const uploadImage = async (file: { uri: string, name: string }, type: string) => {
    if (!profile) return null;
    try {
      const fileName = `${profile.id}/${type}_${Date.now()}.jpg`;
      const response = await fetch(file.uri);
      const blob = await response.blob();
      
      const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          const binaryString = atob(base64);
          const len = binaryString.length;
          const bytes = new Uint8Array(len);
          for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          resolve(bytes.buffer);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      const { error } = await supabase.storage
        .from('verification-docs')
        .upload(fileName, arrayBuffer, { contentType: 'image/jpeg', upsert: false });
      
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from('verification-docs').getPublicUrl(fileName);
      return publicUrl;
    } catch (e) {
      console.error(`[IdentityVerification] Upload error (${type}):`, e);
      return null;
    }
  };

  const handleSubmit = async (
    activeId: string | null, idType: string, idFile: any, billFile: any, 
    selfieFile: any, extractedDetails: any, agreed: boolean, onComplete: () => void
  ) => {
    if (!agreed || !profile) return;
    setSubmitting(true);
    
    // Perform uploads
    const [idUrl, billUrl, selfieUrl] = await Promise.all([
      idFile?.uri ? uploadImage(idFile, 'id_card') : Promise.resolve(idFile?.name === 'draft' ? 'draft' : null),
      billFile?.uri ? uploadImage(billFile, 'billing') : Promise.resolve(billFile?.name === 'draft' ? 'draft' : null),
      selfieFile?.uri ? uploadImage(selfieFile, 'selfie') : Promise.resolve(selfieFile?.name === 'draft' ? 'draft' : null)
    ]);

    const submissionData = {
      id: activeId || undefined,
      residentid: profile.id,
      fullname: profile.fullName,
      id_type: idType,
      id_url: idUrl,
      bill_url: billUrl,
      selfie_url: selfieUrl,
      extracted_details: extractedDetails,
      status: 'pending',
      updated_at: new Date().toISOString()
    };

    try {
      const { error } = await supabase
        .from('verifications')
        .upsert(submissionData, { onConflict: 'residentid,status' });
      if (error) throw error;
    } catch (e) {
      await OfflineSyncService.queueRequest('verifications', submissionData, 'residentid,status');
      toastService.show({ type: 'info', title: 'Offline Mode', message: 'Your application has been queued locally.' });
    }
    
    await NotificationService.sendNotification(
      profile.id,
      "Verification Submitted",
      "Your identity verification application has been received.",
      "verification",
      "normal"
    );

    AudioService.playSuccessSound();
    AudioService.speakFeedback();

    setSubmitting(false);
    onComplete();
  };

  return { submitting, uploadImage, handleSubmit };
}
