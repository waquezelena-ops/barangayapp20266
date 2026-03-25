import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, Image, 
  Switch, ActivityIndicator, Modal, Dimensions 
} from 'react-native';
import { BlurView } from 'expo-blur';
import { 
  MapPin, Mail, Phone, Moon, Bell, Shield, 
  ChevronRight, Edit3, Camera, Fingerprint, X, 
  LogOut, AlertCircle, Smartphone
} from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';

const { width } = Dimensions.get('window');

interface ProfileViewProps {
  profile: any;
  displayName: string;
  avatarSource: any;
  uploadingAvatar: boolean;
  handlePickAvatar: () => void;
  setIsEditing: (e: boolean) => void;
  isDarkMode: boolean;
  setIsDarkMode: (v: boolean) => void;
  emergencyAlerts: boolean;
  setEmergencyAlerts: (v: boolean) => void;
  biometricEnabled: boolean;
  enableBiometrics: () => Promise<any>;
  disableBiometrics: () => Promise<void>;
  showAccountDetail: null | 'email' | 'mobile';
  setShowAccountDetail: (v: null | 'email' | 'mobile') => void;
  showSignOutConfirm: boolean;
  setShowSignOutConfirm: (v: boolean) => void;
  signOut: () => void;
  handleDeleteAccount: () => void;
  isDeviceTrusted: boolean;
  trustThisDevice: () => Promise<void>;
}


export const ProfileView: React.FC<ProfileViewProps> = ({
  profile, displayName, avatarSource, uploadingAvatar, handlePickAvatar,
  setIsEditing, isDarkMode, setIsDarkMode, emergencyAlerts, setEmergencyAlerts,
  biometricEnabled, enableBiometrics, disableBiometrics,
  showAccountDetail, setShowAccountDetail,
  showSignOutConfirm, setShowSignOutConfirm,
  signOut, handleDeleteAccount,
  isDeviceTrusted, trustThisDevice
}) => {

  const street = profile.address?.street || '';
  const subdivision = profile.address?.subdivision || '';
  const barangay = profile.address?.barangay || '';
  const city = profile.address?.city || '';
  const province = profile.address?.province || '';

  const fullAddress = [
    street,
    subdivision,
    barangay,
    city,
    province
  ].filter(Boolean).join(', ');


  return (
    <>
      <View style={styles.bentoSection}>
        <View style={styles.identityCard}>
          <BlurView intensity={20} style={StyleSheet.absoluteFill} tint="light" />
          <TouchableOpacity style={styles.avatarWrapper} onPress={handlePickAvatar} disabled={uploadingAvatar}>
            <View style={styles.largeAvatar}>
              {avatarSource ? (
                <Image source={{ uri: avatarSource }} style={styles.avatarImg as any} />
              ) : (
                <Text style={styles.avatarInitialLarge}>{displayName.charAt(0).toUpperCase()}</Text>
              )}
            </View>
            <View style={styles.editAvatarBtn}>
              {uploadingAvatar ? <ActivityIndicator size="small" color="#fff" /> : <Camera size={16} color="#fff" />}
            </View>
          </TouchableOpacity>

          <View style={styles.identityInfo}>
            <View style={styles.nameBadgeRow}>
              <Text style={styles.residentName} numberOfLines={1}>{displayName}</Text>
              {profile.status === 'verified' && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>VERIFIED</Text>
                </View>
              )}
            </View>
            <View style={styles.locationRow}>
              <MapPin size={14} color="#444651" />
              <Text style={styles.locationText} numberOfLines={2}>
                {fullAddress || 'Address not set'}
              </Text>

            </View>
            <View style={styles.idChipRow}>
              <View style={styles.idChip}>
                <Text style={styles.idChipText}>ID: {profile.brgyId || profile.id?.substring(0, 10).toUpperCase()}</Text>
              </View>
            </View>
            
            <TouchableOpacity style={styles.editProfileFloatBtn} onPress={() => setIsEditing(true)}>
              <Edit3 size={16} color="#fff" />
              <Text style={styles.editProfileFloatText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.roleCard}>
          <View style={styles.roleCardBlob} />
          <View>
            <Text style={styles.roleCardLabel}>CURRENT ROLE</Text>
            <Text style={styles.roleCardTitle}>{(profile.role || 'RESIDENT').toUpperCase()}</Text>
          </View>
          <View style={styles.statsSection}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Reports Filed</Text>
              <Text style={styles.statVal}>{(profile as any).reportscount ?? profile.reportsCount ?? 0}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Community Karma</Text>
              <Text style={[styles.statVal, { color: '#6cf8bb' }]}>{profile.karma ?? 0}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Account Information</Text>
        <View style={styles.accountGrid}>
          <TouchableOpacity style={styles.accountCard} onPress={() => setShowAccountDetail('email')}>
            <View style={styles.accountIconBox}><Mail size={20} color="#00236f" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.accountLabel}>EMAIL ADDRESS</Text>
              <Text style={styles.accountVal} numberOfLines={1}>{profile.email || 'Not provided'}</Text>
            </View>
            <ChevronRight size={16} color="#757682" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.accountCard} onPress={() => setShowAccountDetail('mobile')}>
            <View style={styles.accountIconBox}><Phone size={20} color="#00236f" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.accountLabel}>MOBILE NUMBER</Text>
              <Text style={styles.accountVal} numberOfLines={1}>{profile.mobileNumber || 'Not provided'}</Text>
            </View>
            <ChevronRight size={16} color="#757682" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Security Hardening</Text>
        <View style={styles.preferencesContainer}>
          <View style={styles.prefRow}>
            <View style={[styles.prefIconBg, { backgroundColor: 'rgba(0,35,111,0.06)' }]}><Smartphone size={20} color="#00236f" /></View>
            <View style={styles.prefInfo}>
              <Text style={styles.prefName}>Device Trust</Text>
              <Text style={styles.prefDesc}>{isDeviceTrusted ? "TRUSTED (120 DAYS)" : "NOT TRUSTED"}</Text>
            </View>
            <TouchableOpacity
              style={[styles.securityBtn, { backgroundColor: isDeviceTrusted ? "#f0fdf4" : "#f8fafc", borderWidth: 1, borderColor: isDeviceTrusted ? "#bbf7d0" : "#e2e8f0" }]}
              onPress={async () => {
                if (isDeviceTrusted) {
                  // Already trusted
                } else {
                  await trustThisDevice();
                }
              }}
            >
              <Text style={[styles.securityBtnText, { color: isDeviceTrusted ? "#166534" : "#64748b" }]}>
                {isDeviceTrusted ? "ACTIVE" : "TRUST THIS DEVICE"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>App Preferences</Text>

        <View style={styles.preferencesContainer}>
          <View style={styles.prefRow}>
            <View style={[styles.prefIconBg, { backgroundColor: 'rgba(0,35,111,0.06)' }]}><Moon size={20} color="#00236f" /></View>
            <View style={styles.prefInfo}>
              <Text style={styles.prefName}>Appearance</Text>
              <Text style={styles.prefDesc}>Switch between Light and Dark mode</Text>
            </View>
            <Switch value={isDarkMode} onValueChange={setIsDarkMode} />
          </View>
          <View style={styles.prefRow}>
            <View style={[styles.prefIconBg, { backgroundColor: 'rgba(0,108,73,0.06)' }]}><Bell size={20} color="#006c49" /></View>
            <View style={styles.prefInfo}>
              <Text style={styles.prefName}>Emergency Alerts</Text>
              <Text style={styles.prefDesc}>Immediate push for disaster warnings</Text>
            </View>
            <Switch value={emergencyAlerts} onValueChange={setEmergencyAlerts} />
          </View>
          <View style={[styles.prefRow, { borderBottomWidth: 0 }]}>
            <View style={[styles.prefIconBg, { backgroundColor: 'rgba(0,35,111,0.06)' }]}><Fingerprint size={20} color="#00236f" /></View>
            <View style={styles.prefInfo}>
              <Text style={styles.prefName}>Biometric Login</Text>
              <Text style={styles.prefDesc}>{biometricEnabled ? 'FaceID / TouchID Active' : 'Use Biometrics for faster access'}</Text>
            </View>
            <Switch 
              value={biometricEnabled} 
              onValueChange={async (v) => {
                if (v) await enableBiometrics();
                else await disableBiometrics();
              }} 
            />
          </View>
        </View>
      </View>

      {/* Account Detail Modal */}
      <Modal visible={!!showAccountDetail} transparent animationType="fade" onRequestClose={() => setShowAccountDetail(null)}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={StyleSheet.absoluteFill} 
            activeOpacity={1} 
            onPress={() => setShowAccountDetail(null)} 
          />
          <Animatable.View animation="zoomIn" duration={400} style={styles.detailPopup}>
            <View style={styles.modalLine} />
            <View style={styles.popupHeader}>
              <View style={styles.popupIconCircle}>
                {showAccountDetail === 'email' ? <Mail size={24} color="#00236f" /> : <Phone size={24} color="#00236f" />}
              </View>
              <Text style={styles.popupTitle}>{showAccountDetail === 'email' ? 'Primary Email' : 'Mobile Number'}</Text>
            </View>
            
            <View style={styles.popupContent}>
              <Text style={styles.popupValue}>
                {showAccountDetail === 'email' ? profile.email : profile.mobileNumber}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Shield size={12} color="#007a5e" />
                <Text style={{ fontSize: 9, fontWeight: '900', color: '#007a5e', letterSpacing: 1 }}>ENCRYPTED & VERIFIED</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.popupCloseBtn} onPress={() => setShowAccountDetail(null)}>
              <Text style={styles.popupCloseText}>CLOSE</Text>
            </TouchableOpacity>
          </Animatable.View>
        </View>
      </Modal>

      {/* Sign Out Confirmation Modal */}
      <Modal visible={showSignOutConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <Animatable.View animation="zoomIn" duration={300} style={styles.confirmPopup}>
            <AlertCircle size={48} color="#ba1a1a" />
            <Text style={styles.confirmTitle}>Sign Out?</Text>
            <Text style={styles.confirmSub}>Are you sure you want to log out of your Resident Portal account?</Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => setShowSignOutConfirm(false)}>
                <Text style={styles.confirmCancelText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmOk} onPress={signOut}>
                <Text style={styles.confirmOkText}>SIGN OUT</Text>
              </TouchableOpacity>
            </View>
          </Animatable.View>
        </View>
      </Modal>

      <View style={styles.dangerZone}>
        <TouchableOpacity style={styles.btnSignOut} onPress={() => setShowSignOutConfirm(true)}>
          <Text style={styles.btnSignOutText}>Sign Out</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnDeactivate} onPress={handleDeleteAccount}>
          <Text style={styles.btnDeactivateText}>Deactivate My Account</Text>
        </TouchableOpacity>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  bentoSection: { gap: 16, marginBottom: 32 },
  identityCard: { 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderRadius: 36, 
    padding: 32, 
    alignItems: 'center', 
    shadowColor: '#00236f', 
    shadowOffset: { width: 0, height: 20 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 30, 
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    overflow: 'hidden'
  },
  avatarWrapper: { position: 'relative', marginBottom: 24 },
  largeAvatar: { 
    width: 120, 
    height: 120, 
    borderRadius: 44, 
    backgroundColor: '#f1f5f9', 
    borderWidth: 6, 
    borderColor: '#fff', 
    justifyContent: 'center', 
    alignItems: 'center', 
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20
  },
  avatarImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  avatarInitialLarge: { fontSize: 48, fontWeight: '900', color: '#001d4a' },
  editAvatarBtn: { 
    position: 'absolute', 
    bottom: -4, 
    right: -4, 
    width: 42, 
    height: 42, 
    borderRadius: 16, 
    backgroundColor: '#001d4a', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 4, 
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5
  },
  identityInfo: { alignItems: 'center', gap: 12, width: '100%' },
  nameBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center', flexWrap: 'wrap' },
  residentName: { fontSize: 26, fontWeight: '900', color: '#0f172a', letterSpacing: -0.8 },
  verifiedBadge: { 
    backgroundColor: '#f0fdf4', 
    paddingHorizontal: 12, 
    paddingVertical: 4, 
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#bbf7d0'
  },
  verifiedText: { fontSize: 10, fontWeight: '900', color: '#166534', letterSpacing: 1 },
  locationRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8, 
    backgroundColor: '#f8fafc', 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 100,
    maxWidth: '90%'
  },
  locationText: { fontSize: 13, color: '#64748b', fontWeight: '600', textAlign: 'center' },
  idChipRow: { flexDirection: 'row', marginTop: 4 },
  idChip: { backgroundColor: '#f1f5f9', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12 },
  idChipText: { fontSize: 11, fontWeight: '800', color: '#001d4a', letterSpacing: 0.5 },
  editProfileFloatBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8, 
    backgroundColor: '#001d4a', 
    paddingHorizontal: 20, 
    paddingVertical: 12, 
    borderRadius: 100, 
    marginTop: 16,
    shadowColor: '#001d4a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4
  },
  editProfileFloatText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  roleCard: { 
    backgroundColor: '#001d4a', 
    borderRadius: 32, 
    padding: 28, 
    overflow: 'hidden', 
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10
  },
  roleCardBlob: { position: 'absolute', top: -40, right: -40, width: 140, height: 140, borderRadius: 70, backgroundColor: '#1e3a8a', opacity: 0.3 },
  roleCardLabel: { fontSize: 10, fontWeight: '900', color: 'rgba(255,255,255,0.6)', letterSpacing: 2, marginBottom: 4 },
  roleCardTitle: { fontSize: 32, fontWeight: '900', color: '#fff', letterSpacing: -1 },
  statsSection: { marginTop: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statLabel: { fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  statVal: { fontSize: 22, fontWeight: '900', color: '#fff' },
  sectionContainer: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 16, paddingHorizontal: 4, letterSpacing: -0.5 },
  accountGrid: { gap: 12 },
  accountCard: { 
    backgroundColor: '#fff', 
    padding: 20, 
    borderRadius: 24, 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 16, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.04, 
    shadowRadius: 12, 
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  accountIconBox: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  accountLabel: { fontSize: 10, fontWeight: '900', color: '#94a3b8', letterSpacing: 1.5, marginBottom: 4 },
  accountVal: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  preferencesContainer: { 
    backgroundColor: '#fff', 
    borderRadius: 28, 
    overflow: 'hidden', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.04, 
    shadowRadius: 12, 
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  prefRow: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  prefIconBg: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  prefInfo: { flex: 1 },
  prefName: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 2 },
  prefDesc: { fontSize: 12, color: '#64748b', lineHeight: 18 },
  dangerZone: { alignItems: 'center', paddingTop: 24, gap: 20, marginBottom: 60 },
  btnSignOut: { backgroundColor: '#f1f5f9', width: '100%', paddingVertical: 20, borderRadius: 20, alignItems: 'center' },
  btnSignOutText: { fontSize: 16, fontWeight: '800', color: '#0f172a' },
  btnDeactivate: { paddingVertical: 8 },
  btnDeactivateText: { fontSize: 12, fontWeight: '900', color: '#ba1a1a', letterSpacing: 1.5, textTransform: 'uppercase' },
  securityBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, minWidth: 100, alignItems: 'center' },
  securityBtnText: { fontSize: 11, fontWeight: '900' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,18,51,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalLine: { width: 40, height: 5, backgroundColor: '#edeef0', borderRadius: 2.5, alignSelf: 'center', marginBottom: 24 },
  detailPopup: { backgroundColor: '#fff', width: width * 0.9, borderRadius: 36, padding: 24, shadowColor: '#00236f', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.3, shadowRadius: 40, elevation: 25 },
  popupHeader: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 24 },
  popupIconCircle: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#f0f3ff', justifyContent: 'center', alignItems: 'center' },
  popupTitle: { fontSize: 20, fontWeight: '900', color: '#001d4a', letterSpacing: -0.5 },
  popupContent: { alignItems: 'center', backgroundColor: '#f8fafc', padding: 24, borderRadius: 28, marginBottom: 24, borderWidth: 1, borderColor: '#edf2f7' },
  popupValue: { fontSize: 20, fontWeight: '800', color: '#0f172a', marginBottom: 12, textAlign: 'center' },
  popupCloseBtn: { backgroundColor: '#001d4a', width: '100%', height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  popupCloseText: { color: '#fff', fontSize: 14, fontWeight: '900', letterSpacing: 1.5 },
  confirmPopup: { backgroundColor: '#fff', width: width * 0.9, borderRadius: 36, padding: 32, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.2, shadowRadius: 30 },
  confirmTitle: { fontSize: 24, fontWeight: '900', color: '#0f172a', marginTop: 20 },
  confirmSub: { fontSize: 15, color: '#64748b', textAlign: 'center', marginTop: 12, lineHeight: 22, marginBottom: 32 },
  confirmActions: { flexDirection: 'row', gap: 16, width: '100%' },
  confirmCancel: { flex: 1, height: 56, borderRadius: 16, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  confirmCancelText: { fontSize: 14, fontWeight: '800', color: '#444651', letterSpacing: 1 },
  confirmOk: { flex: 1, height: 56, borderRadius: 16, backgroundColor: '#ba1a1a', alignItems: 'center', justifyContent: 'center' },
  confirmOkText: { fontSize: 14, fontWeight: '800', color: '#fff', letterSpacing: 1 },
});
