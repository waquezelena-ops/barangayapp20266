import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, 
  ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Animatable from 'react-native-animatable';
import { 
  ChevronLeft, XCircle, ShieldCheck, Info 
} from 'lucide-react-native';
import { IdentificationCheck, DocumentGallery, RejectionModal } from '../components/VerificationReviewModules';
import { useVerificationReview } from '../hooks/useVerificationReview';

export default function VerificationReview({ resident, onBack }: { resident: any, onBack: () => void }) {
  const {
    showDenyModal, setShowDenyModal, rejectionReason, setRejectionReason,
    submitting, loading, verificationData,
    handleApprove, handleDeny
  } = useVerificationReview(resident, onBack);

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#001d4a" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={28} color="#001d4a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Review Identity</Text>
        <View style={styles.pendingBadge}>
           <Text style={styles.pendingText}>PENDING</Text>
        </View>
      </View>

      <Animatable.View animation="fadeIn" duration={800} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.sectionHeader}>
             <Info size={18} color="#001d4a" />
             <Text style={styles.sectionTitle}>Identity Verification Check</Text>
          </View>

          <IdentificationCheck verificationData={verificationData} resident={resident} />
          <View style={styles.sectionDivider} />
          <Text style={styles.sectionTitle}>Attached Documents</Text>
          <DocumentGallery verificationData={verificationData} />
        </ScrollView>
      </Animatable.View>

      <View style={styles.footer}>
         <BlurView intensity={90} style={StyleSheet.absoluteFill} tint="light" />
         <View style={styles.actionRow}>
            <TouchableOpacity 
              style={[styles.denyBtn, submitting && styles.btnDisabled]} 
              onPress={() => setShowDenyModal(true)}
              disabled={submitting}
            >
               <XCircle size={20} color="#ba1a1a" />
               <Text style={styles.denyBtnText}>Reject</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.approveBtn, submitting && styles.btnDisabled]} 
              onPress={handleApprove}
              disabled={submitting}
            >
               <ShieldCheck size={20} color="#fff" />
               <Text style={styles.approveBtnText}>Approve Resident</Text>
            </TouchableOpacity>
         </View>
      </View>

      <RejectionModal 
        visible={showDenyModal} reason={rejectionReason} setReason={setRejectionReason}
        onClose={() => setShowDenyModal(false)} onConfirm={handleDeny}
        submitting={submitting}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { 
    height: 64, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(0,0,0,0.05)' 
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#001d4a' },
  pendingBadge: { backgroundColor: '#fff7ed', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, borderWidth: 1, borderColor: '#ffedd5' },
  pendingText: { fontSize: 10, fontWeight: '900', color: '#c2410c', letterSpacing: 0.5 },
  scroll: { padding: 24, paddingBottom: 140 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#001d4a' },
  sectionDivider: { height: 1, backgroundColor: '#f3f4f6', marginVertical: 32 },
  footer: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    paddingHorizontal: 24, 
    paddingBottom: 40, 
    paddingTop: 20, 
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    overflow: 'hidden'
  },
  actionRow: { flexDirection: 'row', gap: 12 },
  approveBtn: { flex: 2, height: 60, borderRadius: 30, backgroundColor: '#001d4a', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  approveBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  denyBtn: { flex: 1, height: 60, borderRadius: 30, backgroundColor: '#fff', borderWidth: 2, borderColor: '#fee2e2', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  denyBtnText: { color: '#ba1a1a', fontSize: 15, fontWeight: '800' },
  btnDisabled: { opacity: 0.5 }
});
