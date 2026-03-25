import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { XCircle, CheckCircle2, Clock, BadgeCheck, Info } from 'lucide-react-native';

interface VerificationStatusModalProps {
  visible: boolean;
  onClose: () => void;
  verification: any;
}

export const VerificationStatusModal: React.FC<VerificationStatusModalProps> = ({ 
  visible, onClose, verification 
}) => {
  if (!verification) return null;
  const details = verification.extracted_details || {};

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.statusModalContent}>
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderInfo}>
              <Text style={styles.modalTitle}>Verification Status</Text>
              <Text style={styles.modalSubtitle}>
                Application #{verification.id?.toString().substring(0, 8).toUpperCase()}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.modalCloseBtn}>
              <XCircle size={24} color="#c5c5d3" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.timelineContainer}>
              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, styles.dotDone]}>
                  <CheckCircle2 size={12} color="#fff" />
                </View>
                <View style={styles.timelineLine} />
                <Text style={styles.timelineText}>Submitted</Text>
              </View>
              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, styles.dotActive]}>
                  <Clock size={12} color="#fff" />
                </View>
                <View style={[styles.timelineLine, styles.lineInactive]} />
                <Text style={[styles.timelineText, styles.textActive]}>Under Review</Text>
              </View>
              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, styles.dotInactive]} />
                <Text style={[styles.timelineText, styles.textInactive]}>Fully Verified</Text>
              </View>
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <BadgeCheck size={20} color="#00236f" />
                <Text style={styles.summaryTitle}>Application Summary</Text>
              </View>

              <View style={styles.summaryGrid}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>ID TYPE</Text>
                  <Text style={styles.summaryValue}>{verification.id_type || "N/A"}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>FULL NAME</Text>
                  <Text style={styles.summaryValue}>{verification.fullname || details.fullName || "N/A"}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>ID NUMBER</Text>
                  <Text style={styles.summaryValue}>{details.idNumber || "PENDING EXTRACTION"}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>PERMANENT ADDRESS</Text>
                  <Text style={styles.summaryValue}>{details.address || "N/A"}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>SUBMITTED ON</Text>
                  <Text style={styles.summaryValue}>{new Date(verification.created_at).toLocaleDateString()}</Text>
                </View>
              </View>
            </View>

            {verification.status === "rejected" ? (
              <View style={styles.rejectionBox}>
                <XCircle size={16} color="#ba1a1a" />
                <Text style={styles.rejectionText}>
                  REJECTED: {verification.extracted_details?.rejection_reason || "Unclear documents. Please re-submit."}
                </Text>
              </View>
            ) : (
              <View style={styles.infoBox}>
                <Info size={16} color="#264191" />
                <Text style={styles.infoText}>
                  Our verification staff is manually confirming your details. This typically takes 24-48 hours.
                </Text>
              </View>
            )}
          </ScrollView>

          <TouchableOpacity style={styles.modalActionBtn} onPress={onClose}>
            <Text style={styles.modalActionText}>Close Summary</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,29,74,0.6)', justifyContent: 'center', alignItems: 'center' },
  statusModalContent: { backgroundColor: "#fff", borderRadius: 32, padding: 24, maxHeight: "85%", width: "92%", alignSelf: "center" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24, paddingHorizontal: 4 },
  modalHeaderInfo: { gap: 2 },
  modalTitle: { fontSize: 20, fontWeight: "900", color: "#001d4a" },
  modalSubtitle: { fontSize: 11, fontWeight: "700", color: "#757682", letterSpacing: 0.5 },
  modalCloseBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#f8f9fb", justifyContent: "center", alignItems: "center" },
  timelineContainer: { flexDirection: "row", justifyContent: "space-between", marginBottom: 32, paddingHorizontal: 10 },
  timelineItem: { alignItems: "center", flex: 1 },
  timelineDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: "#edeef0", justifyContent: "center", alignItems: "center", zIndex: 2 },
  dotDone: { backgroundColor: "#006c49" },
  dotActive: { backgroundColor: "#00236f", borderWidth: 4, borderColor: "#d1e3ff" },
  dotInactive: { backgroundColor: "#edeef0" },
  timelineLine: { position: "absolute", top: 12, left: "50%", right: "-50%", height: 2, backgroundColor: "#006c49", zIndex: 1 },
  lineInactive: { backgroundColor: "#edeef0" },
  timelineText: { fontSize: 10, fontWeight: "800", color: "#757682", marginTop: 8 },
  textActive: { color: "#00236f" },
  textInactive: { color: "#c5c5d3" },
  summaryCard: { backgroundColor: "#f8f9fb", borderRadius: 24, padding: 20, gap: 16, marginBottom: 20 },
  summaryHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 },
  summaryTitle: { fontSize: 14, fontWeight: "800", color: "#001d4a" },
  summaryGrid: { gap: 12 },
  summaryRow: { gap: 4 },
  summaryLabel: { fontSize: 9, fontWeight: "900", color: "#757682", letterSpacing: 1 },
  summaryValue: { fontSize: 14, fontWeight: "700", color: "#191c1e" },
  rejectionBox: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#ffdad633", padding: 8, borderRadius: 12, marginBottom: 16 },
  rejectionText: { fontSize: 10, color: "#ba1a1a", fontWeight: "600" },
  infoBox: { flexDirection: "row", gap: 10, backgroundColor: "#f0f3ff", padding: 16, borderRadius: 16, alignItems: "center", marginBottom: 16 },
  infoText: { flex: 1, fontSize: 12, color: "#264191", fontWeight: "600", lineHeight: 18 },
  modalActionBtn: { backgroundColor: "#001d4a", paddingVertical: 16, borderRadius: 18, alignItems: "center", marginTop: 24 },
  modalActionText: { color: "#fff", fontSize: 15, fontWeight: "800" },
});
