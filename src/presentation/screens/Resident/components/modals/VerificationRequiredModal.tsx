import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Lock, ArrowRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface VerificationRequiredModalProps {
  visible: boolean;
  onClose: () => void;
  onNavigate: () => void;
}

export const VerificationRequiredModal: React.FC<VerificationRequiredModalProps> = ({ 
  visible, onClose, onNavigate 
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.premiumAlertModal}>
          <LinearGradient colors={["#fff", "#f0f3ff"]} style={styles.alertGradient}>
            <View style={styles.alertIconCircle}>
              <Lock size={40} color="#00236f" />
            </View>
            <Text style={styles.alertMainTitle}>Verification Required</Text>
            <Text style={styles.alertDescription}>
              This feature is only available for verified residents. Please complete your identity verification to access all services.
            </Text>
            <View style={styles.alertActionStack}>

              <TouchableOpacity
                style={styles.alertPrimaryBtn}
                onPress={() => {
                  onClose();
                  onNavigate();
                }}
              >
                <LinearGradient colors={["#001d4a", "#00236f"]} style={styles.alertBtnGradient}>
                  <Text style={styles.alertPrimaryText}>GET VERIFIED NOW</Text>
                  <ArrowRight size={16} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity style={styles.alertSecondaryBtn} onPress={onClose}>
                <Text style={styles.alertSecondaryText}>MAYBE LATER</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,29,74,0.6)', justifyContent: 'center', alignItems: 'center' },
  premiumAlertModal: { width: "85%", borderRadius: 32, overflow: "hidden" },
  alertGradient: { padding: 32, alignItems: "center" },
  alertIconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#ffeceb", justifyContent: "center", alignItems: "center", marginBottom: 24 },
  alertMainTitle: { fontSize: 22, fontWeight: "900", color: "#001d4a", textAlign: "center", marginBottom: 12 },
  alertDescription: { fontSize: 13, color: "#444651", textAlign: "center", lineHeight: 20, marginBottom: 24 },
  alertActionStack: { width: "100%", gap: 12 },
  alertPrimaryBtn: { width: "100%", height: 56, borderRadius: 16, overflow: "hidden" },
  alertBtnGradient: { flex: 1, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 10 },
  alertPrimaryText: { color: "#fff", fontSize: 13, fontWeight: "800" },
  alertSecondaryBtn: { width: "100%", height: 48, justifyContent: "center", alignItems: "center" },
  alertSecondaryText: { color: "#757682", fontSize: 13, fontWeight: "800" },
});
