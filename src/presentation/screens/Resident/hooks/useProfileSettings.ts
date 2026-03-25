import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { supabase } from '@core/services/supabase';
import * as ImagePicker from 'expo-image-picker';

export function useProfileSettings(profile: any, updateProfile: (u: any) => Promise<any>, signOut: () => Promise<any>, deleteAccount: () => Promise<any>) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [localAvatarUri, setLocalAvatarUri] = useState<string | null>(null);
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [street, setStreet] = useState('');
  const [subdivision, setSubdivision] = useState('');
  const [barangay, setBarangay] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [email, setEmail] = useState('');
  
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [emergencyAlerts, setEmergencyAlerts] = useState(true);

  useEffect(() => {
    if (profile) {
      let fnameStr = profile.firstName || '';
      let lnameStr = profile.lastName || '';
      if (!fnameStr && profile.fullName) {
        const parts = profile.fullName.split(' ');
        fnameStr = parts[0];
        lnameStr = parts.slice(1).join(' ');
      }
      setFirstName(fnameStr);
      setLastName(lnameStr);
      setUsername(profile.username || '');
      setMobileNumber(profile.mobileNumber || '');
      setStreet(profile.address?.street || '');
      setSubdivision(profile.address?.subdivision || '');
      setBarangay(profile.address?.barangay || '');
      setCity(profile.address?.city || '');
      setProvince(profile.address?.province || '');
      setEmail(profile.email || '');
    }
  }, [profile]);

  const handlePickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Required', 'Please allow photo access to upload a profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setLocalAvatarUri(uri);
      await uploadAvatar(uri);
    }
  };

  const uploadAvatar = async (uri: string) => {
    setUploadingAvatar(true);
    try {
      const fileExt = uri.split('.').pop() ?? 'jpg';
      const fileName = `avatar_${profile.id}_${Date.now()}.${fileExt}`;
      const filePath = `avatars/${profile.id}/${fileName}`;

      const response = await fetch(uri);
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

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, arrayBuffer, { 
          contentType: `image/${fileExt}`,
          upsert: true 
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('documents').getPublicUrl(filePath);
      await updateProfile({ avatar_url: urlData.publicUrl });
      Alert.alert('✓ Photo Updated', 'Your profile picture has been saved.');
    } catch (e: any) {
      Alert.alert('Upload Failed', e.message);
      setLocalAvatarUri(null);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    const fullName = `${firstName} ${lastName}`.trim();
    const updates = {
      fullName,
      firstName,
      lastName,
      username,
      email,
      mobileNumber,
      address: { ...profile.address, street, subdivision, barangay, city, province }
    };
    const { error } = await updateProfile(updates);
    setIsSaving(false);
    if (error) {
      Alert.alert('Error', error);
    } else {
      setIsEditing(false);
      Alert.alert('✓ Saved', 'Your profile has been updated.');
    }
  };

  const handleCancel = () => {
    if (profile) {
      let fnameStr = profile.firstName || '';
      let lnameStr = profile.lastName || '';
      if (!fnameStr && profile.fullName) {
        const parts = profile.fullName.split(' ');
        fnameStr = parts[0];
        lnameStr = parts.slice(1).join(' ');
      }
      setFirstName(fnameStr);
      setLastName(lnameStr);
      setUsername(profile.username || '');
      setMobileNumber(profile.mobileNumber || '');
      setStreet(profile.address?.street || '');
      setSubdivision(profile.address?.subdivision || '');
      setBarangay(profile.address?.barangay || '');
      setCity(profile.address?.city || '');
      setProvince(profile.address?.province || '');
    }
    setIsEditing(false);
  };

  const handleDeleteAccount = () => {
    Alert.alert('Delete My Account', 'This action cannot be undone. All data will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete Permanently', style: 'destructive', onPress: async () => {
        const { error } = await deleteAccount();
        if (error) Alert.alert('Error', 'Could not delete account. Try again later.');
      }}
    ]);
  };

  return {
    isEditing, setIsEditing, isSaving, uploadingAvatar, localAvatarUri,
    firstName, setFirstName, lastName, setLastName, username, mobileNumber, setMobileNumber,
    street, setStreet, subdivision, setSubdivision, barangay, setBarangay,
    city, setCity, province, setProvince, email, setEmail,
    isDarkMode, setIsDarkMode, emergencyAlerts, setEmergencyAlerts,
    handlePickAvatar, handleSave, handleCancel, handleDeleteAccount
  };
}
