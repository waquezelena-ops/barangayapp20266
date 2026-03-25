import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { toastService } from '@core/services/toastService';
import { AudioService } from '@core/services/AudioService';

export type ScanningStatus = 'positioning' | 'detected' | 'verifying' | 'captured' | 'Scanning ID Document...' | 'Verifying ID Authenticity...' | 'Verifying Image Integrity...';

export function useVerificationScanning(profile: any) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanningStatus, setScanningStatus] = useState<ScanningStatus>('positioning');
  const [showExtractedForm, setShowExtractedForm] = useState(false);
  const [extractedDetails, setExtractedDetails] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    suffix: '',
    idNumber: '',
    address: '',
    birthday: '',
    gender: ''
  });

  const handleIdCapture = async (setIdFile: (f: any) => void) => {
    const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });
    if (!res.canceled) {
      const file = { name: res.assets[0].fileName || `id_card.jpg`, uri: res.assets[0].uri };
      setIdFile(file);
      setExtractedDetails({ firstName: '', lastName: '', middleName: '', suffix: '', idNumber: '', address: '', birthday: '', gender: '' });
      setIsScanning(true);
      setScanningStatus('Scanning ID Document...');
      
      // Simulate OCR and Verification Pipeline
      setTimeout(() => {
        setScanningStatus('Verifying ID Authenticity...');
        
        setTimeout(() => {
          const isBlurry = Math.random() < 0.1;
          if (isBlurry) {
            setIsScanning(false);
            toastService.show({ type: 'warning', title: 'Quality Alert', message: 'Image too blurry. Please re-capture with better lighting.' });
            setIdFile(null);
            return;
          }

          const mockIdNum = `PRC-${Math.floor(1000000 + Math.random() * 9000000)}`;
          setExtractedDetails({ 
            firstName: profile?.firstName || 'JUAN', 
            middleName: profile?.middleName || 'SANTOS',
            lastName: profile?.lastName || 'DELA CRUZ',
            suffix: profile?.suffix || '',
            idNumber: mockIdNum,
            address: typeof profile?.address === 'string' ? profile?.address : '123 RIZAL ST, SUN VALLEY, PARAÑAQUE',
            birthday: profile?.birthday || '1992-05-15',
            gender: 'MALE'
          });
          setIsScanning(false);
          setShowExtractedForm(true);
          AudioService.playSuccessSound();
        }, 1500);
      }, 1500);
    }
  };

  return { isScanning, scanningStatus, showExtractedForm, setShowExtractedForm, extractedDetails, setExtractedDetails, handleIdCapture };
}
