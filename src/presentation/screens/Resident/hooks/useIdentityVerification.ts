import { useState, useRef, useEffect } from 'react';
import { Animated } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useVerificationDraft } from './useVerificationDraft';
import { useVerificationScanning } from './useVerificationScanning';
import { useVerificationSubmission } from './useVerificationSubmission';

export function useIdentityVerification(profile: any, onBack: () => void) {
  const [step, setStep] = useState(1);
  const [idType, setIdType] = useState('');
  const [idFile, setIdFile] = useState<any>(null);
  const [billFile, setBillFile] = useState<any>(null);
  const [selfieFile, setSelfieFile] = useState<any>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [showIdDropdown, setShowIdDropdown] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const progressAnim = useRef(new Animated.Value(0.33)).current;
  const cameraRef = useRef<any>(null);

  // Modular Hooks
  const scanning = useVerificationScanning(profile);
  const draft = useVerificationDraft(profile, idType, idFile, billFile, selfieFile, scanning.extractedDetails);
  const submission = useVerificationSubmission(profile);

  useEffect(() => {
    draft.loadDraft((data: any) => {
      setIdType(data.id_type || '');
      if (data.id_url) setIdFile({ name: 'draft' });
      if (data.bill_url) setBillFile({ name: 'draft' });
      if (data.selfie_url) setSelfieFile({ name: 'draft' });
      if (data.extracted_details) scanning.setExtractedDetails(data.extracted_details);
    });
  }, [profile]);

  const updateProgress = (n: number) => {
    Animated.timing(progressAnim, { toValue: n / 3, duration: 500, useNativeDriver: false }).start();
    setStep(n);
  };

  const handleUpload = async (type: 'id' | 'bill') => {
    if (type === 'id') {
      await scanning.handleIdCapture(setIdFile);
    } else {
      const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });
      if (!res.canceled) {
        setBillFile({ name: res.assets[0].fileName || `bill.jpg`, uri: res.assets[0].uri });
      }
    }
  };

  const takeSelfie = async () => {
    if (cameraRef.current) {
      const p = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      setSelfieFile({ uri: p.uri, name: 'selfie.jpg' });
      setShowCamera(false);
      setFaceDetected(false);
    }
  };

  const handleSubmit = async () => {
    await submission.handleSubmit(
      draft.activeId, idType, idFile, billFile, selfieFile, 
      scanning.extractedDetails, agreed, 
      () => draft.setCurrentStatus('pending')
    );
  };

  return {
    step, setStep, idType, setIdType, idFile, setIdFile, 
    billFile, setBillFile, selfieFile, setSelfieFile,
    showCamera, setShowCamera, faceDetected, setFaceDetected,
    agreed, setAgreed, showIdDropdown, setShowIdDropdown, 
    showDatePicker, setShowDatePicker, progressAnim, cameraRef,
    
    // Pass through from modular hooks
    ...scanning, ...draft, ...submission,
    
    saveDraft: (nextStep: number) => draft.saveDraft(nextStep, updateProgress),
    updateProgress, handleUpload, takeSelfie, handleSubmit
  };
}
