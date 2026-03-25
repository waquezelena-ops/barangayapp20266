import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ActivityIndicator, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { X, Activity, AlertTriangle, ShieldAlert as SOS, Zap, Smartphone, Phone } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';

const { width } = Dimensions.get('window');

interface SOSModalsProps {
  showSOSCategory: boolean;
  setShowSOSCategory: (show: boolean) => void;
  setSelectedSOSCategory: (cat: string) => void;
  handleSOSDispatch: (bypass?: boolean) => Promise<void>;
  showSOSDispatchModal: boolean;
  setShowSOSDispatchModal: (show: boolean) => void;
  sosLoading: boolean;
  selectedSOSCategory: string | null;
  handleSOSDirectCall: () => void;
}

export const SOSModals: React.FC<SOSModalsProps> = ({
  showSOSCategory, setShowSOSCategory, setSelectedSOSCategory,
  handleSOSDispatch, showSOSDispatchModal, setShowSOSDispatchModal,
  sosLoading, selectedSOSCategory, handleSOSDirectCall
}) => {
  return (
    <>
      {/* SOS Category Modal */}
      <Modal visible={showSOSCategory} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={90} style={StyleSheet.absoluteFill} tint="dark" />
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setShowSOSCategory(false)} />
          <Animatable.View animation="zoomIn" duration={400} style={styles.categoryModal}>
            <View style={styles.modalLine} />
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryTitle}>EMERGENCY TYPE</Text>
              <TouchableOpacity onPress={() => setShowSOSCategory(false)}>
                <X size={24} color="#757682" />
              </TouchableOpacity>
            </View>
            <Text style={styles.categorySub}>Select a category for faster response.</Text>

            <View style={styles.categoryGrid}>
              {[
                { id: "Medical", title: "Medical", icon: Activity, color: "#ba1a1a", bg: "#ffdad633" },
                { id: "Fire", title: "Fire", icon: AlertTriangle, color: "#ba1a1a", bg: "#ffdad633" },
                { id: "Crime", title: "Crime", icon: SOS, color: "#ba1a1a", bg: "#ffdad633" },
                { id: "Disaster", title: "Disaster", icon: Zap, color: "#ba1a1a", bg: "#ffdad633" },
              ].map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.categoryBtn}
                  onPress={() => {
                    setSelectedSOSCategory(cat.id);
                    handleSOSDispatch(false);
                  }}
                >
                  <View style={[styles.catIconBox, { backgroundColor: cat.bg, borderWidth: 1, borderColor: "#ba1a1a22" }]}>
                    <cat.icon size={32} color={cat.color} strokeWidth={2.5} />
                  </View>
                  <Text style={styles.catLabel}>{cat.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animatable.View>
        </View>
      </Modal>

      {/* SOS Dispatch Confirmation Modal */}
      <Modal visible={showSOSDispatchModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={90} style={StyleSheet.absoluteFill} tint="dark" />
          <Animatable.View animation="zoomIn" duration={400} style={[styles.categoryModal, { paddingBottom: 40 }]}>
            <View style={styles.modalLine} />
            <View style={{ alignItems: "center", marginVertical: 24 }}>
              {sosLoading ? (
                <>
                  <View style={styles.sosRippleContainer}>
                    <ActivityIndicator size="large" color="#ba1a1a" />
                  </View>
                  <Text style={styles.dispatchMainText}>SECURE CONNECTION...</Text>
                  <Text style={styles.dispatchSubText}>Establishing digital bridge with Sun Valley Command</Text>
                </>
              ) : (
                <>
                  <View style={[styles.sosIconCircle, { backgroundColor: "#ba1a1a", width: 80, height: 80, borderRadius: 40 }]}>
                    <SOS size={40} color="#fff" />
                  </View>
                  <Text style={styles.dispatchMainText}>READY TO DISPATCH</Text>
                  <Text style={styles.dispatchSubText}>You are requesting help for a {selectedSOSCategory} emergency.</Text>
                </>
              )}
            </View>

            {!sosLoading && (
              <View style={{ gap: 12 }}>
                <TouchableOpacity
                  style={[styles.dispatchActionBtn, { backgroundColor: "#ba1a1a" }]}
                  onPress={() => handleSOSDispatch(true)}
                >
                  <Smartphone size={20} color="#fff" />
                  <Text style={styles.dispatchActionText}>NOTIFY VIA APP</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.dispatchActionBtn, { backgroundColor: "#f3f4f6", borderWidth: 1, borderColor: "#edeef0" }]}
                  onPress={handleSOSDirectCall}
                >
                  <Phone size={20} color="#191c1e" />
                  <Text style={[styles.dispatchActionText, { color: "#191c1e" }]}>CALL BARANGAY DIRECT</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ alignSelf: "center", marginTop: 12 }}
                  onPress={() => setShowSOSDispatchModal(false)}
                >
                  <Text style={styles.cancelText}>CANCEL</Text>
                </TouchableOpacity>
              </View>
            )}
          </Animatable.View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,29,74,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalLine: { width: 40, height: 4, backgroundColor: '#edeef0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  categoryModal: { backgroundColor: "#fff", borderRadius: 32, padding: 32, width: "92%", maxHeight: "90%" },
  categoryHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  categoryTitle: { fontSize: 18, fontWeight: "900", color: "#001d4a", letterSpacing: 1 },
  categorySub: { fontSize: 14, color: "#757682", fontWeight: "600", marginBottom: 24 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  categoryBtn: { width: (width - 64 - 32 - 16) / 2, alignItems: "center", gap: 12, marginBottom: 8 },
  catIconBox: { width: "100%", height: 100, borderRadius: 24, justifyContent: "center", alignItems: "center" },
  catLabel: { fontSize: 15, fontWeight: "800", color: "#191c1e" },
  sosRippleContainer: { width: 100, height: 100, borderRadius: 50, backgroundColor: "#ffdad633", justifyContent: "center", alignItems: "center", marginBottom: 20 },
  dispatchMainText: { fontSize: 20, fontWeight: "900", color: "#00236f", letterSpacing: 1 },
  dispatchSubText: { fontSize: 13, color: "#757682", textAlign: "center", marginTop: 8, paddingHorizontal: 20, lineHeight: 20 },
  sosIconCircle: { justifyContent: "center", alignItems: "center" },
  dispatchActionBtn: { width: "100%", height: 64, borderRadius: 20, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  dispatchActionText: { color: "#fff", fontSize: 14, fontWeight: "800", letterSpacing: 0.5 },
  cancelText: { color: "#757682", fontWeight: "800", fontSize: 13 }
});
