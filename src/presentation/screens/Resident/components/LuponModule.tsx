import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Image, StyleSheet } from 'react-native';
import { 
  Gavel, UserCircle, UserCheck, ChevronRight, ChevronDown, Calendar, Clock, 
  CloudUpload, X, Scale 
} from 'lucide-react-native';

interface Props {
  luponTab: 'apply' | 'history';
  luponStep: number;
  setLuponStep: (s: number) => void;
  profile: any;
  luponData: any;
  setLuponData: (d: any) => void;
  handleTagRespondent: () => void;
  taggedRespondent: any;
  setShowNaturePicker: (v: boolean) => void;
  setPickerTarget: (t: 'lupon' | 'health') => void;
  setShowDatePicker: (v: boolean) => void;
  setShowTimePicker: (v: boolean) => void;
  luponEvidence: string[];
  setLuponEvidence: (e: any) => void;
  pickEvidence: () => void;
  setShowLuponConfirmModal: (v: boolean) => void;
  submitting: boolean;
  loadingHistory: boolean;
  luponHistory: any[];
  setSelectedRequest: (r: any) => void;
  setShowLuponModal: (v: boolean) => void;
  animateModal: (v: boolean) => void;
}

export const LuponModule: React.FC<Props> = ({
  luponTab, luponStep, setLuponStep, profile, luponData, setLuponData, handleTagRespondent, 
  taggedRespondent, setShowNaturePicker, setPickerTarget, setShowDatePicker, setShowTimePicker,
  luponEvidence, setLuponEvidence, pickEvidence, setShowLuponConfirmModal, submitting,
  loadingHistory, luponHistory, setSelectedRequest, setShowLuponModal, animateModal
}) => {
  const renderLuponStep = () => {
    switch (luponStep) {
      case 0:
        return (
          <View style={styles.formCard}>
            <View style={styles.introHeader}>
              <Gavel size={40} color="#00236f" />
              <Text style={styles.introTitle}>Filing a Complaint</Text>
              <Text style={styles.introSub}>The Lupon Tagapamayapa provides a venue for amicable settlement of disputes within the barangay.</Text>
            </View>
            <View style={styles.complainantBox}>
              <Text style={styles.inputLabel}>COMPLAINANT (YOU)</Text>
              <View style={styles.profileStatic}>
                <UserCircle size={24} color="#757682" />
                <Text style={styles.profileStaticText}>{profile?.fullName || 'Loading...'}</Text>
              </View>
              <Text style={styles.helperText}>Your registered information will be used as the primary complainant identity.</Text>
            </View>
            <TouchableOpacity style={styles.finalSubmitBtn} onPress={() => setLuponStep(1)}>
              <Text style={styles.finalSubmitText}>Start Filing</Text>
              <ChevronRight size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        );
      case 1:
        return (
          <View>
            <View style={styles.formSectionHeader}>
              <Text style={styles.sectionStepText}>STEP 01 OF 03</Text>
              <Text style={styles.sectionTitle}>Respondent Details</Text>
            </View>
            <View style={styles.formCard}>
              <View style={styles.inputGroup}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.inputLabel}>FIRST NAME <Text style={styles.requiredStar}>*</Text></Text>
                  <TextInput style={styles.input} value={luponData.firstName} onChangeText={(t) => setLuponData({...luponData, firstName: t})} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>LAST NAME <Text style={styles.requiredStar}>*</Text></Text>
                  <TextInput style={styles.input} value={luponData.lastName} onChangeText={(t) => setLuponData({...luponData, lastName: t})} />
                </View>
              </View>
              <TouchableOpacity style={styles.tagBtn} onPress={handleTagRespondent}>
                <UserCheck size={16} color={taggedRespondent ? "#006c49" : "#00236f"} />
                <Text style={[styles.tagBtnText, taggedRespondent && { color: '#006c49' }]}>{taggedRespondent ? "RESIDENT TAGGED" : "TAG REGISTERED RESIDENT"}</Text>
              </TouchableOpacity>
              <Text style={styles.inputLabel}>RESPONDENT'S ADDRESS <Text style={styles.requiredStar}>*</Text></Text>
              <TextInput style={styles.input} placeholder="House No., Street, Block" value={luponData.respondentAddress} onChangeText={(t) => setLuponData({...luponData, respondentAddress: t})} />
            </View>
            <View style={styles.stepActions}>
              <TouchableOpacity style={styles.stepBack} onPress={() => setLuponStep(0)}><Text style={styles.stepBackText}>Back</Text></TouchableOpacity>
              <TouchableOpacity style={styles.stepNext} onPress={() => { setLuponStep(2); }}><Text style={styles.stepNextText}>Next Step</Text></TouchableOpacity>
            </View>
          </View>
        );
      case 2:
        return (
          <View>
            <View style={styles.formSectionHeader}>
              <Text style={styles.sectionStepText}>STEP 02 OF 03</Text>
              <Text style={styles.sectionTitle}>Incident Details</Text>
            </View>
            <View style={styles.formCard}>
              <Text style={styles.inputLabel}>NATURE OF COMPLAINT <Text style={styles.requiredStar}>*</Text></Text>
              <TouchableOpacity style={styles.simpleSelect} onPress={() => setShowNaturePicker(true)}>
                <Text style={styles.selectText}>{luponData.nature}</Text>
                <ChevronDown size={18} color="#757682" />
              </TouchableOpacity>
              <View style={styles.inputGroup}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.inputLabel}>DATE <Text style={styles.requiredStar}>*</Text></Text>
                  <TouchableOpacity style={styles.simpleSelect} onPress={() => { setPickerTarget('lupon'); setShowDatePicker(true); }}>
                    <Text style={styles.selectText}>{luponData.incidentDate || 'Select Date'}</Text>
                    <Calendar size={18} color="#757682" />
                  </TouchableOpacity>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>TIME <Text style={styles.requiredStar}>*</Text></Text>
                  <TouchableOpacity style={styles.simpleSelect} onPress={() => { setPickerTarget('lupon'); setShowTimePicker(true); }}>
                    <Text style={styles.selectText}>{luponData.incidentTime || 'Select Time'}</Text>
                    <Clock size={18} color="#757682" />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.inputLabel}>NARRATIVE STATEMENT <Text style={styles.requiredStar}>*</Text></Text>
              <TextInput style={[styles.input, { height: 120 }]} placeholder="Describe the incident..." multiline value={luponData.statement} onChangeText={(t) => setLuponData({...luponData, statement: t})} />
            </View>
            <View style={styles.stepActions}>
              <TouchableOpacity style={styles.stepBack} onPress={() => setLuponStep(1)}><Text style={styles.stepBackText}>Back</Text></TouchableOpacity>
              <TouchableOpacity style={styles.stepNext} onPress={() => { setLuponStep(3); }}><Text style={styles.stepNextText}>Next Step</Text></TouchableOpacity>
            </View>
          </View>
        );
      case 3:
        return (
          <View>
            <View style={styles.formSectionHeader}>
              <Text style={styles.sectionStepText}>STEP 03 OF 03</Text>
              <Text style={styles.sectionTitle}>Evidence & Review</Text>
            </View>
            <View style={styles.formCard}>
              <TouchableOpacity style={styles.evidenceUploadBox} onPress={pickEvidence}>
                <CloudUpload size={32} color="#00236f" />
                <Text style={styles.uploadTitle}>Upload Photos or Documents</Text>
                <Text style={styles.uploadSub}>Max 10MB per file</Text>
              </TouchableOpacity>
              {luponEvidence.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.evidencePreviewScroll}>
                  {luponEvidence.map((uri, idx) => (
                    <View key={idx} style={styles.evidenceThumbContainer}>
                      <Image source={{ uri }} style={styles.evidenceThumb} />
                      <TouchableOpacity style={styles.removeThumb} onPress={() => setLuponEvidence((prev: any[]) => prev.filter((_, i) => i !== idx))}>
                        <X size={12} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              )}
            </View>
            <View style={styles.noticeCard}>
              <View style={styles.noticeHeader}>
                <Scale size={20} color="#ba1a1a" />
                <Text style={styles.noticeTitle}>LEGAL NOTICE</Text>
              </View>
              <Text style={styles.legalNoticeText}>By submitting this complaint, you certify that the information provided is true and correct.</Text>
            </View>
            <View style={styles.stepActions}>
              <TouchableOpacity style={styles.stepBack} onPress={() => setLuponStep(2)}><Text style={styles.stepBackText}>Back</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.finalSubmitBtn, { flex: 2 }]} onPress={() => setShowLuponConfirmModal(true)} disabled={submitting}>
                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.finalSubmitText}>Submit Complaint</Text>}
              </TouchableOpacity>
            </View>
          </View>
        );
      default:
        return null;
    }
  };

  if (luponTab === 'apply') {
    return (
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {renderLuponStep()}
      </ScrollView>
    );
  }

  return (
    <View style={styles.content}>
      {loadingHistory ? (
         <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#001d4a" /></View>
      ) : luponHistory.length === 0 ? (
         <View style={styles.emptyContainer}>
            <Gavel size={48} color="#edeef0" />
            <Text style={styles.emptyTitle}>No Cases Found</Text>
         </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          {luponHistory.map(item => (
            <TouchableOpacity key={item.id} style={styles.historyCard} onPress={() => { setSelectedRequest(item); setShowLuponModal(true); animateModal(true); }}>
              <View style={styles.historyCardHeader}>
                 <View style={[styles.historyIconBox, { backgroundColor: item.status === 'resolved' ? '#e6fcf5' : '#fff1f0' }]}>
                    <Gavel size={18} color={item.status === 'resolved' ? '#007a5e' : '#cf1322'} />
                 </View>
                 <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.historyType}>{item.nature_of_complaint}</Text>
                    <Text style={styles.historyDate}>{new Date(item.created_at).toLocaleDateString()}</Text>
                 </View>
                 <View style={[styles.statusBadge, item.status === 'resolved' ? styles.statusSuccess : styles.statusPending]}>
                    <Text style={[styles.statusText, item.status === 'resolved' ? styles.textSuccess : styles.textPending]}>{item.status?.toUpperCase()}</Text>
                 </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, paddingHorizontal: 20 },
  formCard: { backgroundColor: '#fff', padding: 20, borderRadius: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  introHeader: { alignItems: 'center', marginVertical: 20 },
  introTitle: { fontSize: 20, fontWeight: '900', color: '#001d4a', marginTop: 16 },
  introSub: { fontSize: 13, color: '#757682', textAlign: 'center', marginTop: 8, lineHeight: 20, paddingHorizontal: 20 },
  complainantBox: { marginTop: 20, padding: 16, backgroundColor: '#f8fafc', borderRadius: 16 },
  inputLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 8, marginTop: 16 },
  profileStatic: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  profileStaticText: { fontSize: 15, fontWeight: '800', color: '#1e293b' },
  helperText: { fontSize: 11, color: '#94a3b8', marginTop: 12, fontWeight: '500' },
  finalSubmitBtn: { backgroundColor: '#00236f', paddingVertical: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12 },
  finalSubmitText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  formSectionHeader: { marginVertical: 20 },
  sectionStepText: { fontSize: 10, fontWeight: '900', color: '#00236f', letterSpacing: 1 },
  sectionTitle: { fontSize: 22, fontWeight: '900', color: '#001d4a', marginTop: 4 },
  inputGroup: { flexDirection: 'row', gap: 12 },
  input: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: '#1e293b' },
  requiredStar: { color: '#ba1a1a' },
  tagBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, padding: 12, backgroundColor: '#f1f5f9', borderRadius: 12, alignSelf: 'flex-start' },
  tagBtnText: { fontSize: 11, fontWeight: '800', color: '#00236f' },
  stepActions: { flexDirection: 'row', gap: 12, marginTop: 12 },
  stepBack: { flex: 1, paddingVertical: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  stepBackText: { color: '#64748b', fontSize: 14, fontWeight: '800' },
  stepNext: { flex: 2, backgroundColor: '#00236f', paddingVertical: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stepNextText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  simpleSelect: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, marginTop: 4 },
  selectText: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  evidenceUploadBox: { height: 160, backgroundColor: '#f8fafc', borderRadius: 16, borderStyle: 'dashed', borderWidth: 2, borderColor: '#cbd5e1', justifyContent: 'center', alignItems: 'center', gap: 8 },
  uploadTitle: { fontSize: 14, fontWeight: '800', color: '#00236f' },
  uploadSub: { fontSize: 11, color: '#757682', fontWeight: '500' },
  evidencePreviewScroll: { flexDirection: 'row', marginTop: 16 },
  evidenceThumbContainer: { marginRight: 12, position: 'relative' },
  evidenceThumb: { width: 80, height: 80, borderRadius: 12 },
  removeThumb: { position: 'absolute', top: -4, right: -4, width: 20, height: 20, borderRadius: 10, backgroundColor: '#ba1a1a', justifyContent: 'center', alignItems: 'center' },
  noticeCard: { backgroundColor: '#fff1f0', padding: 16, borderRadius: 16, marginVertical: 12, borderWidth: 1, borderColor: '#ffa39e' },
  noticeHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  noticeTitle: { fontSize: 12, fontWeight: '900', color: '#cf1322' },
  legalNoticeText: { fontSize: 11, color: '#cf1322', fontWeight: '500', lineHeight: 16 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', opacity: 0.5 },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: '#64748b', marginTop: 12 },
  historyCard: { backgroundColor: '#fff', borderRadius: 20, marginBottom: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 6, elevation: 1 },
  historyCardHeader: { flexDirection: 'row', alignItems: 'center' },
  historyIconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  historyType: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  historyDate: { fontSize: 11, color: '#64748b', fontWeight: '600', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  statusSuccess: { backgroundColor: '#e6fcf5' },
  statusPending: { backgroundColor: '#fff7e6' },
  statusText: { fontSize: 10, fontWeight: '900' },
  textSuccess: { color: '#007a5e' },
  textPending: { color: '#d46b08' },
});
