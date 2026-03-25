import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, Image, ActivityIndicator } from 'react-native';
import { X, User, Check, MapPin, Mail, Cake, Settings as SettingsIcon, Shield } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  profile: any;
  profileLoading: boolean;
  setActiveSubView: (view: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible, onClose, profile, profileLoading, setActiveSubView
}) => {
  if (!profile) return null;

  const street = profile.address?.street || '';
  const subdivision = profile.address?.subdivision || '';
  const barangay = profile.address?.barangay || '';
  const city = profile.address?.city || '';
  const province = profile.address?.province || '';

  const fullAddress = [street, subdivision, barangay, city, province].filter(Boolean).join(', ');

  const displayName = profile.first_name && profile.last_name
    ? `${profile.first_name} ${profile.last_name}`
    : profile.fullName || "Resident Sentinel";

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.profileModalContent}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 }}>
            <View style={styles.modalLine} />
            <View style={styles.profileModalHeader}>
              <View>
                <Text style={styles.profileModalTitle}>Account Settings</Text>
                <Text style={styles.profileModalSub}>MANAGE YOUR RESIDENT IDENTITY</Text>
              </View>
              <TouchableOpacity onPress={onClose}>
                <X size={24} color="#757682" />
              </TouchableOpacity>
            </View>

            {profileLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#001d4a" />
                <Text style={styles.loadingText}>REFRESHING IDENTITY DATA...</Text>
              </View>
            ) : (
              <>
                <Animatable.View animation="fadeInUp" duration={800} style={styles.profileIdCard}>
                  <LinearGradient colors={["#001d4a", "#003a8c", "#001d4a"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cardGradient}>
                    <BlurView intensity={20} style={StyleSheet.absoluteFill} />
                    <View style={styles.idCardHeader}>
                      <View>
                        <Text style={styles.cardBrand}>REPUBLIKA NG PILIPINAS</Text>
                        <Text style={styles.cardBarangay}>SUN VALLEY, PARAÑAQUE CITY</Text>
                      </View>
                      <Image source={require("@assets/logo_official.png")} style={styles.cardLogo} resizeMode="contain" />
                    </View>

                    <View style={styles.cardBody}>
                      <View style={styles.idAvatarBox}>
                        {profile.avatar_url ? (
                          <Image source={{ uri: profile.avatar_url }} style={styles.idAvatar} />
                        ) : (
                          <User size={60} color="#fff" strokeWidth={1.5} />
                        )}
                        <View style={styles.verifyBadge}>
                          <Check size={12} color="#001d4a" />
                          <Text style={styles.verifyBadgeText}>VERIFIED</Text>
                        </View>
                      </View>

                      <View style={styles.idMainInfo}>
                        <Text style={styles.idFullName}>{displayName}</Text>
                        <Text style={styles.idNumber}>RES-101-{profile.id?.substring(0, 6).toUpperCase()}</Text>
                        <View style={styles.idRolePill}>
                          <Text style={styles.idRoleText}>{profile.role?.toUpperCase() || "RESIDENT"}</Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.cardStatsGrid}>
                      <View style={styles.statItem}>
                        <Text style={styles.statLabel}>VALID UNTIL</Text>
                        <Text style={styles.statVal}>DEC 2026</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={styles.statLabel}>BORN</Text>
                        <Text style={styles.statVal}>{profile.birthday || "01/01/1995"}</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={styles.statLabel}>MOBILE</Text>
                        <Text style={styles.statVal}>{profile.mobileNumber}</Text>
                      </View>
                    </View>

                    <View style={styles.cardQrSection}>
                      <View style={styles.qrCodeContainer}>
                        <Image
                          source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(profile.id || 'anonymous')}&color=001d4a&bgcolor=ffffff` }}
                          style={{ width: 100, height: 100 }}
                          resizeMode="contain"
                        />
                      </View>
                      <View style={{ flex: 1, marginLeft: 16 }}>
                        <Text style={styles.qrLabel}>SCAN TO VERIFY</Text>
                        <Text style={styles.qrSub}>OFFICIAL SENTINEL PASS</Text>
                        <View style={styles.qrBadge}>
                          <Shield size={10} color="#fff" />
                          <Text style={styles.qrBadgeText}>SECURE ID</Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.cardFooter}>
                      <View style={styles.addressBox}>
                        <MapPin size={10} color="rgba(255,255,255,0.7)" />
                        <Text style={styles.cardAddress} numberOfLines={1}>{fullAddress || "Address not set"}</Text>
                      </View>
                    </View>
                  </LinearGradient>
                </Animatable.View>

                <View style={styles.profileDetailsList}>
                  <View style={styles.detailItem}>
                    <MapPin size={18} color="#757682" />
                    <View>
                      <Text style={styles.detailLabel}>Registered Address</Text>
                      <Text style={styles.detailValue}>{fullAddress || "Not Provided"}</Text>
                    </View>
                  </View>

                  <View style={styles.detailItem}>
                    <Cake size={18} color="#757682" />
                    <View>
                      <Text style={styles.detailLabel}>Date of Birth</Text>
                      <Text style={styles.detailValue}>{profile.birthday || "N/A"}</Text>
                    </View>
                  </View>

                  <View style={styles.detailItem}>
                    <Mail size={18} color="#757682" />
                    <View>
                      <Text style={styles.detailLabel}>Primary Email</Text>
                      <Text style={styles.detailValue}>{profile.email || "N/A"}</Text>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.profileSettingsBtn}
                  onPress={() => {
                    onClose();
                    setActiveSubView("settings");
                  }}
                >
                  <SettingsIcon size={20} color="#00236f" />
                  <Text style={styles.profileSettingsText}>Edit Profile Settings</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,29,74,0.6)', justifyContent: 'center', alignItems: 'center' },
  profileModalContent: { backgroundColor: "#fff", width: "92%", borderRadius: 32, padding: 24, alignSelf: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.2, shadowRadius: 30, elevation: 20, maxHeight: "90%" },
  modalLine: { width: 40, height: 4, backgroundColor: '#edeef0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  profileModalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  profileModalTitle: { fontSize: 20, fontWeight: "900", color: "#001d4a" },
  profileModalSub: { fontSize: 10, fontWeight: "900", color: "#757682", letterSpacing: 1.5, marginTop: 4 },
  loadingContainer: { height: 300, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 16, color: "#001d4a", fontWeight: "800", fontSize: 12 },
  profileIdCard: { borderRadius: 32, overflow: "hidden", minHeight: 420, marginBottom: 24, elevation: 12, shadowColor: '#001d4a', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
  cardGradient: { flex: 1, padding: 24, justifyContent: "space-between" },
  idCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  cardBrand: { color: "rgba(255,255,255,0.6)", fontSize: 8, fontWeight: "900", letterSpacing: 1 },
  cardBarangay: { color: "#fff", fontSize: 10, fontWeight: "900", marginTop: 2 },
  cardLogo: { width: 40, height: 40 },
  cardBody: { flexDirection: "row", alignItems: "center", gap: 16, marginVertical: 10, marginTop: 0 },
  idAvatarBox: { width: 84, height: 84, borderRadius: 24, overflow: "hidden", borderWidth: 3, borderColor: "#fff" },
  idAvatar: { width: "100%", height: "100%" },
  verifyBadge: { position: "absolute", bottom: -4, right: -4, backgroundColor: "#fff", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, flexDirection: "row", alignItems: "center", gap: 2, elevation: 4 },
  verifyBadgeText: { fontSize: 8, fontWeight: "900", color: "#001d4a" },
  idMainInfo: { flex: 1, alignItems: "flex-start", gap: 4 },
  idFullName: { color: "#fff", fontSize: 22, fontWeight: "900", textAlign: "left" },
  idNumber: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  idRolePill: { backgroundColor: "rgba(255,255,255,0.15)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, marginTop: 4 },
  idRoleText: { color: "#fff", fontSize: 8, fontWeight: "900", letterSpacing: 0.5 },
  cardStatsGrid: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.1)", paddingTop: 16, marginBottom: 16 },
  statItem: { gap: 2 },
  statLabel: { color: "rgba(255,255,255,0.5)", fontSize: 7, fontWeight: "900", letterSpacing: 0.5 },
  statVal: { color: "#fff", fontSize: 11, fontWeight: "800" },
  cardQrSection: { flexDirection: "row", alignItems: "center", gap: 16, backgroundColor: "rgba(255,255,255,0.15)", padding: 16, borderRadius: 24, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", marginTop: 8 },
  qrCodeContainer: { backgroundColor: "#fff", padding: 10, borderRadius: 16 },
  qrLabel: { color: "#fff", fontSize: 9, fontWeight: "900", letterSpacing: 0.5 },
  qrSub: { color: "rgba(255,255,255,0.5)", fontSize: 7, fontWeight: "700" },
  qrBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginTop: 6, alignSelf: 'flex-start' },
  qrBadgeText: { color: '#fff', fontSize: 7, fontWeight: '900', letterSpacing: 0.5 },
  cardFooter: { flexDirection: "row", gap: 16, marginTop: 12 },
  addressBox: { flexDirection: "row", alignItems: "center", gap: 4 },
  cardAddress: { color: "rgba(255,255,255,0.6)", fontSize: 8, fontWeight: "700" },
  emailBox: { flexDirection: "row", alignItems: "center", gap: 4 },
  cardEmail: { color: "rgba(255,255,255,0.6)", fontSize: 8, fontWeight: "700" },
  profileDetailsList: { gap: 16 },
  detailItem: { flexDirection: "row", alignItems: "center", gap: 16 },
  detailLabel: { fontSize: 10, fontWeight: "900", color: "#757682", textTransform: "uppercase", letterSpacing: 0.5 },
  detailValue: { fontSize: 13, fontWeight: "700", color: "#191c1e", marginTop: 2 },
  profileSettingsBtn: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#f0f3ff", padding: 16, borderRadius: 16, marginTop: 12 },
  profileSettingsText: { fontSize: 13, fontWeight: "700", color: "#00236f" },
});
