import React from 'react';
import { StyleSheet, ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { useAuth } from '@core/context/AuthContext';
import { ProfileView } from '../components/ProfileView';
import { ProfileEditForm } from '../components/ProfileEditForm';
import { useProfileSettings } from '../hooks/useProfileSettings';
import { ChevronLeft } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';

export default function ProfileSettings({ onBack }: { onBack: () => void }) {
  const { 
    user, profile, updateProfile, signOut, deleteAccount,
    biometricEnabled, enableBiometrics, disableBiometrics,
    isDeviceTrusted, trustThisDevice
  } = useAuth();


  const [showAccountDetail, setShowAccountDetail] = React.useState<null | 'email' | 'mobile'>(null);
  const [showSignOutConfirm, setShowSignOutConfirm] = React.useState(false);

  const {
    isEditing, setIsEditing, isSaving, uploadingAvatar, localAvatarUri,
    firstName, setFirstName, lastName, setLastName, mobileNumber, setMobileNumber,
    street, setStreet, subdivision, setSubdivision, barangay, setBarangay,
    city, setCity, province, setProvince, email, setEmail,
    isDarkMode, setIsDarkMode, emergencyAlerts, setEmergencyAlerts,
    handlePickAvatar, handleSave, handleCancel, handleDeleteAccount
  } = useProfileSettings(profile, updateProfile, signOut, deleteAccount);

  if (!profile) return null;

  const avatarSource = localAvatarUri || profile.avatar_url;
  const displayName = profile.fullName || `${firstName} ${lastName}`.trim() || 'Resident';

  return (
    <View style={styles.container}>
      <View style={styles.subViewHeader}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <TouchableOpacity style={styles.subViewBack} onPress={onBack}>
          <ChevronLeft size={22} color="#001d4a" />
        </TouchableOpacity>
        <Text style={styles.subViewTitle}>Profile Settings</Text>
      </View>

      <Animatable.View animation="fadeIn" duration={800} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {!isEditing ? (
            <ProfileView 
              profile={profile} displayName={displayName} avatarSource={avatarSource}
              uploadingAvatar={uploadingAvatar} handlePickAvatar={handlePickAvatar}
              setIsEditing={setIsEditing} isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode}
              emergencyAlerts={emergencyAlerts} setEmergencyAlerts={setEmergencyAlerts}
              biometricEnabled={biometricEnabled} enableBiometrics={enableBiometrics}
              disableBiometrics={disableBiometrics}
              isDeviceTrusted={isDeviceTrusted} trustThisDevice={trustThisDevice}
              showAccountDetail={showAccountDetail} setShowAccountDetail={setShowAccountDetail}

              showSignOutConfirm={showSignOutConfirm} setShowSignOutConfirm={setShowSignOutConfirm}
              signOut={signOut} handleDeleteAccount={handleDeleteAccount}
            />
          ) : (
            <ProfileEditForm 
              firstName={firstName} setFirstName={setFirstName} lastName={lastName} setLastName={setLastName}
              email={email} setEmail={setEmail} mobileNumber={mobileNumber} setMobileNumber={setMobileNumber}
              street={street} setStreet={setStreet} subdivision={subdivision} setSubdivision={setSubdivision}
              barangay={barangay} setBarangay={setBarangay} city={city} setCity={setCity}
              province={province} setProvince={setProvince} isSaving={isSaving}
              handleSave={handleSave} handleCancel={handleCancel}
            />
          )}
          {!isEditing && <Text style={styles.versionText}>BARANGAY HUB v2.4.0 • BUILT WITH CARE</Text>}
        </ScrollView>
      </Animatable.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  subViewHeader: { height: 72, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.7)', borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)', paddingHorizontal: 20 },
  subViewBack: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginRight: 12, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  subViewTitle: { fontSize: 20, fontWeight: '900', color: '#001d4a', letterSpacing: -0.5 },
  scrollContent: { padding: 20, paddingBottom: 120 },
  versionText: { fontSize: 9, fontWeight: '700', color: '#757682', letterSpacing: 2, textTransform: 'uppercase', marginTop: 24, textAlign: 'center' },
});
