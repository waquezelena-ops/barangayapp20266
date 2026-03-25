import React from 'react';
import { 
  View, Text, StyleSheet, Image, ScrollView, 
  TextInput, Modal, KeyboardAvoidingView, Platform, 
  TouchableOpacity 
} from 'react-native';
import { 
  Scale, User, MessageSquare, Calendar, Navigation, 
  CheckCircle, XCircle 
} from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import * as Animatable from 'react-native-animatable';

export const CaseDetailsCard: React.FC<{ complaint: any; complainant: any; respondent: any }> = ({ 
  complaint, complainant, respondent 
}) => (
  <View style={styles.card}>
     <View style={styles.cardHeader}>
        <Scale size={20} color="#001d4a" />
        <Text style={styles.caseNumber}>CASE DETAILS</Text>
     </View>
     <Text style={styles.filedDate}>Filed on {new Date(complaint.created_at).toLocaleDateString()}</Text>
     
     <View style={styles.divider} />
     
     <View style={styles.metaRow}>
        <View style={styles.metaIcon}>
           <User size={18} color="#757682" />
        </View>
        <View>
           <Text style={styles.metaLabel}>COMPLAINANT</Text>
           <Text style={styles.metaValue}>{complainant?.fullname || 'Loading...'}</Text>
           {complainant?.phone_number && <Text style={styles.phoneText}>{complainant.phone_number}</Text>}
        </View>
     </View>

     <View style={styles.metaRow}>
        <View style={styles.metaIcon}>
           <User size={18} color="#00236f" />
        </View>
        <View>
           <Text style={styles.metaLabel}>RESPONDENT</Text>
           <Text style={styles.metaValue}>{complaint.respondent_name}</Text>
           {respondent && <Text style={styles.phoneText}>Registered: {respondent.phone_number}</Text>}
        </View>
     </View>

     <View style={styles.metaRow}>
        <View style={styles.metaIcon}>
           <MessageSquare size={18} color="#757682" />
        </View>
        <View style={{ flex: 1 }}>
           <Text style={styles.metaLabel}>GRIEVANCE: {complaint.nature_of_complaint}</Text>
           <Text style={styles.description}>{complaint.statement_of_facts || complaint.statement}</Text>
        </View>
     </View>

     <View style={styles.divider} />
     
     <View style={styles.metaRow}>
        <View style={styles.metaIcon}>
           <Calendar size={18} color="#757682" />
        </View>
        <View>
           <Text style={styles.metaLabel}>INCIDENT DETAILS</Text>
           <Text style={styles.metaValue}>{complaint.incident_date || 'N/A'} @ {complaint.incident_time || 'N/A'}</Text>
        </View>
     </View>

     <View style={styles.metaRow}>
        <View style={styles.metaIcon}>
           <Navigation size={18} color="#757682" />
        </View>
        <View>
           <Text style={styles.metaLabel}>RESPONDENT ADDRESS</Text>
           <Text style={styles.metaValue}>{complaint.respondent_address || 'N/A'}</Text>
        </View>
     </View>

     {complaint.evidence_urls && complaint.evidence_urls.length > 0 && (
       <View style={{ marginTop: 12 }}>
          <Text style={styles.metaLabel}>EVIDENCE PHOTOS</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
             {complaint.evidence_urls.map((url: string, index: number) => (
                <TouchableOpacity key={index}>
                   <Image source={{ uri: url }} style={styles.evidenceImage} />
                </TouchableOpacity>
             ))}
          </ScrollView>
       </View>
     )}
     
     {(complaint.hearing_date || complaint.mediation_date) && (
       <View style={styles.mediationBox}>
          <Calendar size={18} color="#001d4a" />
          <View>
             <Text style={styles.mediationLabel}>SCHEDULED MEDIATION</Text>
             <Text style={styles.mediationValue}>{complaint.hearing_date || complaint.mediation_date} @ {complaint.hearing_time || complaint.mediation_time}</Text>
          </View>
       </View>
     )}
  </View>
);

export const ActionModals: React.FC<{ 
  showSchedule: boolean; 
  onCloseSchedule: () => void;
  mediationDate: string;
  setMediationDate: (d: string) => void;
  mediationTime: string;
  setMediationTime: (t: string) => void;
  onConfirmSchedule: () => void;
  showResolve: boolean;
  onCloseResolve: () => void;
  resolutionNotes: string;
  setResolutionNotes: (n: string) => void;
  onConfirmResolve: () => void;
}> = ({ 
  showSchedule, onCloseSchedule, mediationDate, setMediationDate, 
  mediationTime, setMediationTime, onConfirmSchedule,
  showResolve, onCloseResolve, resolutionNotes, setResolutionNotes, onConfirmResolve
}) => (
  <>
    <Modal visible={showSchedule} transparent animationType="fade">
       <View style={styles.modalOverlay}>
          <BlurView intensity={90} style={StyleSheet.absoluteFill} tint="dark" />
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onCloseSchedule} />
          <Animatable.View animation="zoomIn" duration={400} style={{ width: '100%' }}>
             <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%' }}>
                <View style={styles.modalContent}>
                   <Text style={styles.modalTitle}>Set Mediation Date</Text>
                   <TextInput style={styles.input} placeholder="Date (e.g. Oct 12, 2023)" value={mediationDate} onChangeText={setMediationDate} />
                   <TextInput style={styles.input} placeholder="Time (e.g. 10:00 AM)" value={mediationTime} onChangeText={setMediationTime} />
                   <View style={styles.modalActions}>
                      <TouchableOpacity style={styles.cancelBtn} onPress={onCloseSchedule}>
                         <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.confirmBtn} onPress={onConfirmSchedule}>
                         <Text style={styles.confirmText}>Schedule</Text>
                      </TouchableOpacity>
                   </View>
                </View>
             </KeyboardAvoidingView>
          </Animatable.View>
       </View>
    </Modal>

    <Modal visible={showResolve} transparent animationType="fade">
       <View style={styles.modalOverlay}>
          <BlurView intensity={90} style={StyleSheet.absoluteFill} tint="dark" />
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onCloseResolve} />
          <Animatable.View animation="zoomIn" duration={400} style={{ width: '100%' }}>
             <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%' }}>
                <View style={styles.modalContent}>
                   <Text style={styles.modalTitle}>Case Resolution</Text>
                   <TextInput style={[styles.input, { minHeight: 100 }]} placeholder="Enter resolution notes..." multiline value={resolutionNotes} onChangeText={setResolutionNotes} />
                   <View style={styles.modalActions}>
                      <TouchableOpacity style={styles.cancelBtn} onPress={onCloseResolve}>
                         <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: '#00714d' }]} onPress={onConfirmResolve}>
                         <Text style={styles.confirmText}>Finalize Resolution</Text>
                      </TouchableOpacity>
                   </View>
                </View>
             </KeyboardAvoidingView>
          </Animatable.View>
       </View>
    </Modal>
  </>
);

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 28, padding: 24, borderWidth: 1, borderColor: '#eff0f2', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  caseNumber: { fontSize: 13, fontWeight: '800', color: '#001d4a', letterSpacing: 1 },
  filedDate: { fontSize: 12, color: '#757682', marginBottom: 20 },
  divider: { height: 1, backgroundColor: '#f3f4f6', marginBottom: 20 },
  metaRow: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  metaIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  metaLabel: { fontSize: 10, fontWeight: '800', color: '#757682', letterSpacing: 1 },
  metaValue: { fontSize: 14, fontWeight: '700', color: '#191c1e', marginTop: 2 },
  phoneText: { fontSize: 12, color: '#00236f', fontWeight: '800', marginTop: 2 },
  description: { fontSize: 14, color: '#444651', lineHeight: 22, marginTop: 8 },
  mediationBox: { backgroundColor: '#f0f3ff', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 24, borderWidth: 1, borderColor: '#dce1ff' },
  mediationLabel: { fontSize: 9, fontWeight: '800', color: '#00236f', letterSpacing: 1 },
  mediationValue: { fontSize: 16, fontWeight: '800', color: '#001d4a', marginTop: 2 },
  evidenceImage: { width: 120, height: 120, borderRadius: 16, marginRight: 12, backgroundColor: '#f3f4f6' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContent: { backgroundColor: '#fff', borderRadius: 32, padding: 24, gap: 16 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#191c1e' },
  input: { backgroundColor: '#f3f4f6', borderRadius: 16, padding: 16, fontSize: 16, color: '#191c1e' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 12 },
  cancelBtn: { flex: 1, height: 56, borderRadius: 28, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  cancelBtnText: { color: '#444651', fontWeight: '700' },
  confirmBtn: { flex: 2, height: 56, borderRadius: 28, backgroundColor: '#001d4a', justifyContent: 'center', alignItems: 'center' },
  confirmText: { color: '#fff', fontWeight: '800' },
});
