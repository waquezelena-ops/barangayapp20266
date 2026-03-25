import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, 
  TextInput, Modal, ActivityIndicator, KeyboardAvoidingView, Platform 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Animatable from 'react-native-animatable';
import { 
  ChevronLeft, CheckCircle, XCircle, Clock 
} from 'lucide-react-native';
import { ApplicationDetails, DocumentPreview } from '../components/DocumentReviewModules';
import { useDocumentReview } from '../hooks/useDocumentReview';

export default function DocumentReview({ item, onBack }: { item: any; onBack: () => void }) {
  const {
    submitting, showDenyModal, setShowDenyModal, rejectionReason, setRejectionReason, note, setNote,
    handleApprove, handleDeny, handleComplete
  } = useDocumentReview(item, onBack);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={28} color="#00236f" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Review Application</Text>
        <View style={[styles.statusBadge, item.status === 'ready' && { backgroundColor: '#e6fcf5', borderColor: '#c3fae8' }]}>
           <Text style={[styles.statusText, item.status === 'ready' && { color: '#00714d' }]}>{item.status?.toUpperCase()}</Text>
        </View>
      </View>

      <Animatable.View animation="fadeIn" duration={800} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <ApplicationDetails item={item} />
          <DocumentPreview imageUrl={item.image_url} />

          <View style={styles.noteSection}>
             <Text style={styles.noteLabel}>STAFF NOTES (INTERNAL)</Text>
             <TextInput 
               style={styles.noteInput} 
               placeholder="Add comments for other staff..." 
               multiline 
               value={note}
               onChangeText={setNote}
             />
          </View>
        </ScrollView>
      </Animatable.View>

      <View style={styles.footer}>
         <BlurView intensity={90} style={StyleSheet.absoluteFill} tint="light" />
         {item.status === 'pending' ? (
           <View style={styles.actionRow}>
              <TouchableOpacity 
                style={[styles.btnDeny, submitting && styles.btnDisabled]} 
                onPress={() => setShowDenyModal(true)}
                disabled={submitting}
              >
                 <XCircle size={20} color="#ba1a1a" />
                 <Text style={styles.btnDenyText}>Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.btnApprove, submitting && styles.btnDisabled]} 
                onPress={handleApprove}
                disabled={submitting}
              >
                 <CheckCircle size={20} color="#fff" />
                 <Text style={styles.btnApproveText}>Mark Ready</Text>
              </TouchableOpacity>
           </View>
         ) : item.status === 'ready' ? (
           <TouchableOpacity 
             style={[styles.btnComplete, submitting && styles.btnDisabled]} 
             onPress={handleComplete}
             disabled={submitting}
           >
              <Clock size={20} color="#fff" />
              <Text style={styles.btnCompleteText}>Mark as Picked Up</Text>
           </TouchableOpacity>
         ) : (
           <View style={styles.processedState}>
              <CheckCircle size={20} color="#757682" />
              <Text style={styles.processedText}>This application has been processed.</Text>
           </View>
         )}
      </View>

      <Modal visible={showDenyModal} transparent animationType="fade">
         <View style={styles.modalOverlay}>
            <BlurView intensity={90} style={StyleSheet.absoluteFill} tint="dark" />
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setShowDenyModal(false)} />
            <Animatable.View animation="zoomIn" duration={400} style={{ width: '100%', alignItems: 'center' }}>
               <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%', alignItems: 'center' }}>
                  <View style={styles.modalContent}>
                     <Text style={styles.modalTitle}>Rejection Reason</Text>
                     <TextInput 
                       style={styles.reasonInput} 
                       placeholder="Explain why this was rejected..." 
                       multiline 
                       value={rejectionReason}
                       onChangeText={setRejectionReason}
                     />
                     <View style={styles.modalActions}>
                        <TouchableOpacity style={styles.modalCancel} onPress={() => setShowDenyModal(false)}>
                           <Text style={styles.modalCancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={[styles.modalConfirm, (!rejectionReason || submitting) && styles.btnDisabled]} 
                          onPress={handleDeny}
                          disabled={!rejectionReason || submitting}
                        >
                           <Text style={styles.modalConfirmText}>{submitting ? 'Rejecting...' : 'Confirm Rejection'}</Text>
                        </TouchableOpacity>
                     </View>
                  </View>
               </KeyboardAvoidingView>
            </Animatable.View>
         </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#00236f' },
  backBtn: { padding: 4 },
  statusBadge: { backgroundColor: '#fff7ed', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 100, borderWidth: 1, borderColor: '#ffedd5' },
  statusText: { fontSize: 10, fontWeight: '900', color: '#c2410c', letterSpacing: 1 },
  scroll: { padding: 24, paddingBottom: 140 },
  noteSection: { marginTop: 10 },
  noteLabel: { fontSize: 11, fontWeight: '900', color: '#757682', letterSpacing: 1, marginBottom: 8 },
  noteInput: { backgroundColor: '#fff', borderRadius: 16, padding: 16, fontSize: 14, fontWeight: '600', color: '#191c1e', borderWidth: 1, borderColor: '#eff0f2', minHeight: 100, textAlignVertical: 'top' },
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
  btnApprove: { flex: 2, height: 60, borderRadius: 30, backgroundColor: '#00236f', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  btnApproveText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  btnDeny: { flex: 1, height: 60, borderRadius: 30, backgroundColor: '#fff', borderWidth: 2, borderColor: '#fee2e2', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnDenyText: { color: '#ba1a1a', fontSize: 16, fontWeight: '800' },
  btnComplete: { height: 60, borderRadius: 30, backgroundColor: '#00714d', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  btnCompleteText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  processedState: { height: 60, backgroundColor: '#f3f4f6', borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  processedText: { color: '#757682', fontSize: 14, fontWeight: '700' },
  btnDisabled: { opacity: 0.5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContent: { backgroundColor: '#fff', borderRadius: 32, padding: 24, width: '100%', gap: 16 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#191c1e' },
  reasonInput: { backgroundColor: '#f8f9fb', borderRadius: 20, padding: 20, fontSize: 15, textAlignVertical: 'top', minHeight: 120, borderWidth: 1, borderColor: '#f3f4f6' },
  modalActions: { flexDirection: 'row', gap: 12 },
  modalCancel: { flex: 1, height: 56, borderRadius: 28, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  modalCancelText: { color: '#757682', fontWeight: '800' },
  modalConfirm: { flex: 2, height: 56, borderRadius: 28, backgroundColor: '#ba1a1a', justifyContent: 'center', alignItems: 'center' },
  modalConfirmText: { color: '#fff', fontWeight: '800' },
});
