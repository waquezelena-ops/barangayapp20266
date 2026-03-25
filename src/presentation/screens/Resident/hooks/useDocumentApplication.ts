import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@core/services/supabase';
import { toastService } from '@core/services/toastService';
import { KarmaService } from '@core/services/karmaService';
import { OfflineSyncService } from '@core/services/OfflineSyncService';

export type DocType = 'Barangay Clearance' | 'Certificate of Residency' | 'Certificate of Indigency' | 'Barangay ID' | 'Business Clearance/Permit' | 'Construction Clearance';

export function useDocumentApplication(profile: any, config: any, onComplete: () => void) {
  const [docType, setDocType] = useState<DocType>('Barangay Clearance');
  const [flowStep, setFlowStep] = useState(0);
  const [formData, setFormData] = useState<any>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Pickup' | 'E-Wallet'>('Cash on Pickup');
  const [paymentScreenshot, setPaymentScreenshot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showDocConfirmModal, setShowDocConfirmModal] = useState(false);

  const pickScreenshot = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ 
      mediaTypes: 'images', 
      allowsEditing: true, 
      quality: 0.5 
    });
    if (!result.canceled) setPaymentScreenshot(result.assets[0].uri);
  };

  const updateFormData = (field: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
    if (formErrors[field]) setFormErrors(prev => { 
      const newErrors = { ...prev }; 
      delete newErrors[field]; 
      return newErrors; 
    });
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (docType === 'Barangay Clearance') { 
      if (!formData.purpose) errors.purpose = 'Purpose is required'; 
    } else if (docType === 'Certificate of Residency') { 
      if (!formData.purpose) errors.purpose = 'Purpose is required'; 
      if (!formData.years) errors.years = 'Years is required'; 
    } else if (docType === 'Certificate of Indigency') { 
      if (!formData.purpose) errors.purpose = 'Purpose is required'; 
      if (!formData.reason) errors.reason = 'Reason is required'; 
    } else if (docType === 'Barangay ID') { 
      if (!formData.emergencyContact) errors.emergencyContact = 'Required'; 
      if (!formData.emergencyPhone) errors.emergencyPhone = 'Required'; 
    } else if (docType === 'Business Clearance/Permit') { 
      if (!formData.businessName) errors.businessName = 'Required'; 
      if (!formData.nature) errors.nature = 'Required'; 
      if (!formData.address) errors.address = 'Required'; 
    } else if (docType === 'Construction Clearance') { 
      if (!formData.constructionType) errors.constructionType = 'Required'; 
      if (!formData.location) errors.location = 'Required'; 
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      toastService.show({ type: 'error', title: 'FIELDS REQUIRED', message: 'Please fill up all required fields.' });
      return false;
    }
    setFormErrors({});
    return true;
  };

  const handleSubmit = async () => {
    if (!profile) return;
    setSubmitting(true);
    if (!validateForm()) { setSubmitting(false); return; }

    const fees = config?.document_fees || {};
    const amount = fees[docType] || 0;
    
    if (paymentMethod === 'E-Wallet' && amount > 0 && !paymentScreenshot) {
      toastService.show({ type: 'error', title: 'PAYMENT PROOF', message: 'Please upload screenshot.' });
      setSubmitting(false);
      return;
    }

    const requestData = {
      residentid: profile.id,
      type: docType,
      status: paymentMethod === 'E-Wallet' ? 'payment_verification' : 'pending',
      payment_status: amount > 0 ? (paymentMethod === 'E-Wallet' ? 'verification_pending' : 'unpaid') : 'waived',
      amount,
      form_data: formData,
      payment_method: amount > 0 ? paymentMethod : 'N/A',
      payment_screenshot_url: paymentScreenshot,
      date: new Date().toISOString().split('T')[0]
    };

    try {
      const { error } = await supabase.from('documents').insert(requestData);
      if (!error) {
        // Increment Karma
        if (profile?.id) await KarmaService.incrementKarma(profile.id, 10);
        
        toastService.show({ type: 'success', title: 'SUCCESS', message: `Request for ${docType} submitted.` });
        resetForm();
        onComplete();
      } else throw error;
    } catch (e: any) {
      await OfflineSyncService.queueRequest('documents', requestData);
      toastService.show({ type: 'warning', title: 'OFFLINE SAVED', message: "Request saved locally." });
      resetForm();
      onComplete();
    } finally { setSubmitting(false); }
  };

  const resetForm = () => {
    setFormData({});
    setFormErrors({});
    setPaymentScreenshot(null);
    setPaymentMethod('Cash on Pickup');
    setFlowStep(0);
    setShowDocConfirmModal(false);
  };

  return {
    docType, setDocType, flowStep, setFlowStep, formData, updateFormData,
    formErrors, paymentMethod, setPaymentMethod, paymentScreenshot, setPaymentScreenshot, pickScreenshot,
    submitting, showDocConfirmModal, setShowDocConfirmModal, handleSubmit, validateForm
  };
}
