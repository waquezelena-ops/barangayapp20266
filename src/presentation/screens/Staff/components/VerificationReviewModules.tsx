import React from 'react';
import { 
  View, Text, StyleSheet, Image, ScrollView, 
  TextInput, Modal, KeyboardAvoidingView, Platform, 
  TouchableOpacity 
} from 'react-native';
import { 
  AlertCircle, UserCheck as IdCard, Info, ShieldCheck, XCircle 
} from 'lucide-react-native';

interface ComparisonProps {
  label: string;
  idVal: string;
  profileVal: string;
}

const ComparisonRow: React.FC<ComparisonProps> = ({ label, idVal, profileVal }) => (
  <View style={styles.comparisonRow}>
     <View style={styles.comparisonCol}>
        <Text style={styles.comparisonLabel}>{label} (ID)</Text>
        <Text style={styles.comparisonValue}>{idVal || 'N/A'}</Text>
     </View>
     <View style={styles.comparisonCol}>
        <Text style={styles.comparisonLabel}>{label} (Profile)</Text>
        <Text style={[styles.comparisonValue, idVal !== profileVal && styles.mismatchValue]}>{profileVal || 'N/A'}</Text>
     </View>
  </View>
);

export const IdentificationCheck: React.FC<{ verificationData: any; resident: any }> = ({ verificationData, resident }) => {
  const firstNameMismatch = verificationData?.extracted_details?.firstName !== resident.fullName?.split(' ')[0];
  
  return (
    <View style={styles.comparisonCard}>
       <View style={styles.idTypeHeader}>
          <IdCard size={16} color="#001d4a" />
          <Text style={styles.idTypeText}>DOCUMENT: {verificationData?.id_type || 'STANDARD ID'}</Text>
       </View>
       
       <ComparisonRow label="First Name" idVal={verificationData?.extracted_details?.firstName} profileVal={(resident.fullName || resident.fullname)?.split(' ')[0]} />
       <ComparisonRow label="Last Name" idVal={verificationData?.extracted_details?.lastName} profileVal={(resident.fullName || resident.fullname)?.split(' ').pop()} />
       <ComparisonRow label="ID Number" idVal={verificationData?.extracted_details?.idNumber} profileVal="N/A" />
       
       {firstNameMismatch && (
         <View style={styles.mismatchAlert}>
            <AlertCircle size={14} color="#ba1a1a" />
            <Text style={styles.mismatchText}>Name mismatch detected between ID and Profile.</Text>
         </View>
       )}
    </View>
  );
};

export const DocumentGallery: React.FC<{ verificationData: any }> = ({ verificationData }) => (
  <View style={styles.docsGrid}>
     <View style={styles.docCard}>
        <Text style={styles.docLabel}>GOVERNMENT ID PHOTO</Text>
        {verificationData?.id_url ? (
          <Image source={{ uri: verificationData.id_url }} style={styles.docImg} />
        ) : (
          <View style={styles.noDocPlaceholder}><AlertCircle size={32} color="#c5c5d3" /><Text style={styles.noDocText}>No ID Uploaded</Text></View>
        )}
     </View>
     <View style={styles.docCard}>
        <Text style={styles.docLabel}>UTILITY BILL (ADDRESS PROOF)</Text>
        {verificationData?.bill_url ? (
          <Image source={{ uri: verificationData.bill_url }} style={styles.docImg} />
        ) : (
          <View style={styles.noDocPlaceholder}><AlertCircle size={32} color="#c5c5d3" /><Text style={styles.noDocText}>No Bill Uploaded</Text></View>
        )}
     </View>
     <View style={styles.docCard}>
        <Text style={styles.docLabel}>SELFIE ENROLLMENT</Text>
        {verificationData?.selfie_url ? (
          <Image source={{ uri: verificationData.selfie_url }} style={styles.docImg} />
        ) : (
          <View style={styles.noDocPlaceholder}><AlertCircle size={32} color="#c5c5d3" /><Text style={styles.noDocText}>No Selfie Uploaded</Text></View>
        )}
     </View>
  </View>
);

export const RejectionModal: React.FC<{ 
  visible: boolean; 
  reason: string; 
  setReason: (r: string) => void; 
  onClose: () => void; 
  onConfirm: () => void;
  submitting: boolean;
}> = ({ visible, reason, setReason, onClose, onConfirm, submitting }) => (
  <Modal visible={visible} transparent animationType="fade">
     <KeyboardAvoidingView 
       behavior={Platform.OS === 'ios' ? 'padding' : undefined}
       style={styles.modalOverlay}
     >
        <View style={styles.modalContent}>
           <Text style={styles.modalTitle}>Rejection Reason</Text>
           <Text style={styles.modalSub}>Explain why this verification was rejected.</Text>
           <TextInput 
             style={styles.reasonInput}
             placeholder="e.g. Blurry Selfie, ID Mismatch..."
             multiline
             value={reason}
             onChangeText={setReason}
           />
           <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={onClose}>
                 <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalConfirm, !reason && styles.btnDisabled]} 
                onPress={onConfirm}
                disabled={!reason || submitting}
              >
                 <Text style={styles.modalConfirmText}>{submitting ? 'Rejecting...' : 'Reject Application'}</Text>
              </TouchableOpacity>
           </View>
        </View>
     </KeyboardAvoidingView>
  </Modal>
);

const styles = StyleSheet.create({
  comparisonCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, gap: 16, borderWidth: 1, borderColor: '#f3f4f6', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
  idTypeHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8, backgroundColor: '#f0f3ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, alignSelf: 'flex-start' },
  idTypeText: { fontSize: 10, fontWeight: '900', color: '#001d4a' },
  comparisonRow: { flexDirection: 'row', gap: 12 },
  comparisonCol: { flex: 1, gap: 4 },
  comparisonLabel: { fontSize: 10, fontWeight: '700', color: '#757682', letterSpacing: 0.5 },
  comparisonValue: { fontSize: 14, fontWeight: '700', color: '#191c1e' },
  mismatchValue: { color: '#ba1a1a' },
  mismatchAlert: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff1f2', padding: 8, borderRadius: 8, marginTop: 8 },
  mismatchText: { fontSize: 11, color: '#9f1239', fontWeight: '700' },
  docsGrid: { gap: 16 },
  docCard: { backgroundColor: '#fff', borderRadius: 24, padding: 16, gap: 12, borderWidth: 1, borderColor: '#f3f4f6' },
  docLabel: { fontSize: 10, fontWeight: '900', color: '#757682', letterSpacing: 1 },
  docImg: { width: '100%', height: 200, borderRadius: 16, backgroundColor: '#f8f9fb', resizeMode: 'cover' },
  noDocPlaceholder: { width: '100%', height: 200, borderRadius: 16, backgroundColor: '#f8f9fb', justifyContent: 'center', alignItems: 'center', gap: 8, borderStyle: 'dotted', borderWidth: 1, borderColor: '#c5c5d3' },
  noDocText: { fontSize: 12, color: '#757682', fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContent: { backgroundColor: '#fff', borderRadius: 32, padding: 24, width: '100%', gap: 16 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#191c1e' },
  modalSub: { fontSize: 14, color: '#757682' },
  reasonInput: { backgroundColor: '#f8f9fb', borderRadius: 20, padding: 20, fontSize: 15, textAlignVertical: 'top', minHeight: 120, borderWidth: 1, borderColor: '#f3f4f6' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 12 },
  modalCancel: { flex: 1, height: 56, borderRadius: 28, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  modalCancelText: { color: '#444651', fontWeight: '700' },
  modalConfirm: { flex: 2, height: 56, borderRadius: 28, backgroundColor: '#ba1a1a', justifyContent: 'center', alignItems: 'center' },
  modalConfirmText: { color: '#fff', fontWeight: '800' },
  btnDisabled: { opacity: 0.5 }
});
