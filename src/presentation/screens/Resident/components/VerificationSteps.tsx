import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated, 
  ActivityIndicator, TextInput, Modal, Platform 
} from 'react-native';
import { 
  Plus, X, ChevronDown, Trash2, UserCheck as IdCard, 
  Receipt, Camera as CameraIcon, CheckCircle as CheckCircle2,
  CameraView
} from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Animatable from 'react-native-animatable';

const PHILIPPINE_IDS = [
  'UMID (Unified Multi-Purpose ID)', 'Driver\'s License', 'Philippine Passport',
  'PhilSys ID (National ID)', 'SSS ID', 'GSIS ID', 'Voter\'s ID', 
  'PRC ID', 'Postal ID', 'Senior Citizen ID'
];

interface VerificationStepsProps {
  step: number;
  idType: string;
  setIdType: (t: string) => void;
  idFile: any;
  setIdFile: (f: any) => void;
  billFile: any;
  setBillFile: (f: any) => void;
  selfieFile: any;
  setSelfieFile: (f: any) => void;
  showIdDropdown: boolean;
  setShowIdDropdown: (s: boolean) => void;
  isScanning: boolean;
  scanningStatus: string;
  showExtractedForm: boolean;
  extractedDetails: any;
  setExtractedDetails: (d: any) => void;
  showDatePicker: boolean;
  setShowDatePicker: (s: boolean) => void;
  saveDraft: (nextStep: number) => void;
  updateProgress: (n: number) => void;
  handleUpload: (type: 'id' | 'bill') => void;
  showCamera: boolean;
  setShowCamera: (s: boolean) => void;
  cameraRef: any;
  faceDetected: boolean;
  agreed: boolean;
  setAgreed: (a: boolean) => void;
  submitting: boolean;
  handleSubmit: () => void;
}

export const VerificationSteps: React.FC<VerificationStepsProps> = (props) => {
  const {
    step, idType, setIdType, idFile, setIdFile, billFile, setBillFile, selfieFile, setSelfieFile,
    showIdDropdown, setShowIdDropdown, isScanning, scanningStatus, showExtractedForm, extractedDetails,
    setExtractedDetails, showDatePicker, setShowDatePicker, saveDraft, updateProgress, handleUpload,
    showCamera, setShowCamera, cameraRef, faceDetected, agreed, setAgreed, submitting, handleSubmit
  } = props;

  if (step === 1) {
    return (
      <View style={styles.stepContainer}>
        <Text style={styles.stepTitle}>ID Verification</Text>
        <Text style={styles.stepSub}>Upload a clear photo of your government-issued ID.</Text>
        <TouchableOpacity style={styles.dropdown} onPress={() => setShowIdDropdown(true)}>
          <Text style={styles.dropdownText}>{idType || 'Select ID Type'}</Text>
          <ChevronDown size={20} />
        </TouchableOpacity>

        <Modal visible={showIdDropdown} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Choose Identity Document</Text>
              <ScrollView>
                {PHILIPPINE_IDS.map(id => (
                  <TouchableOpacity key={id} style={styles.roleOption} onPress={() => { setIdType(id); setShowIdDropdown(false); }}>
                    <Text style={styles.roleText}>{id}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowIdDropdown(false)}>
                <Text style={styles.cancelBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {!idFile ? (
          <TouchableOpacity style={styles.uploadBox} onPress={() => handleUpload('id')} disabled={!idType}>
            <View style={styles.uploadIconCircle}><IdCard size={32} /></View>
            <Text style={styles.uploadTitle}>Upload ID Photo</Text>
          </TouchableOpacity>
        ) : (
          <View>
            <View style={styles.fileCard}>
              <View style={styles.fileInfo}><Text style={styles.fileName}>{idFile.name}</Text></View>
              <TouchableOpacity onPress={() => setIdFile(null)}><Trash2 size={20} color="#ba1a1a" /></TouchableOpacity>
            </View>
            {isScanning && (
              <View style={[styles.scanningBox, { marginTop: 12, position: 'relative', overflow: 'hidden' }]}>
                <Animatable.View 
                  animation={{ from: { top: 0 }, to: { top: 60 } }} 
                  duration={1500} 
                  iterationCount="infinite" 
                  style={styles.scanLine} 
                />
                <ActivityIndicator size="small" color="#00236f" />
                <Text style={styles.scanningText}>{scanningStatus}</Text>
              </View>
            )}
          </View>
        )}

        {showExtractedForm && idFile && !isScanning && (
          <View style={styles.ocrForm}>
            <Text style={styles.ocrTitle}>Details Extracted</Text>
            <Text style={styles.ocrSubtitle}>Confirm if the data matches your ID.</Text>
            
            <View style={styles.ocrGrid}>
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>FIRST NAME</Text>
                <TextInput style={styles.formInput} value={extractedDetails.firstName} onChangeText={t=>setExtractedDetails({...extractedDetails, firstName:t})} />
              </View>
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>MIDDLE NAME</Text>
                <TextInput style={styles.formInput} value={extractedDetails.middleName} onChangeText={t=>setExtractedDetails({...extractedDetails, middleName:t})} />
              </View>
            </View>

            <View style={styles.ocrGrid}>
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>LAST NAME</Text>
                <TextInput style={styles.formInput} value={extractedDetails.lastName} onChangeText={t=>setExtractedDetails({...extractedDetails, lastName:t})} />
              </View>
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>ID NUMBER</Text>
                <TextInput style={styles.formInput} value={extractedDetails.idNumber} onChangeText={t=>setExtractedDetails({...extractedDetails, idNumber:t})} />
              </View>
            </View>

            <View style={styles.ocrField}>
              <Text style={styles.ocrLabel}>HOME ADDRESS</Text>
              <TextInput style={[styles.formInput, { height: 64 }]} multiline value={extractedDetails.address} onChangeText={t=>setExtractedDetails({...extractedDetails, address:t})} />
            </View>

            <View style={styles.ocrGrid}>
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>BIRTHDAY</Text>
                <TouchableOpacity style={styles.formInput} onPress={() => setShowDatePicker(true)}>
                  <Text style={{ fontSize: 14, color: '#191c1e', lineHeight: 46 }}>{extractedDetails.birthday || 'Select Date'}</Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={(extractedDetails.birthday && !isNaN(Date.parse(extractedDetails.birthday))) ? new Date(extractedDetails.birthday) : new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(false);
                      if (selectedDate) setExtractedDetails({ ...extractedDetails, birthday: selectedDate.toISOString().split('T')[0] });
                    }}
                  />
                )}
              </View>
              <View style={styles.ocrField}><Text style={styles.ocrLabel}>GENDER</Text><TextInput style={styles.formInput} value={extractedDetails.gender} onChangeText={t=>setExtractedDetails({...extractedDetails, gender:t})} /></View>
            </View>
          </View>
        )}
        <TouchableOpacity style={[styles.nextBtn, !idFile && styles.btnDisabled]} onPress={() => saveDraft(2)} disabled={!idFile}><Text style={styles.nextBtnText}>Next Step</Text></TouchableOpacity>
      </View>
    );
  }

  if (step === 2) {
    return (
      <View style={styles.stepContainer}>
        <Text style={styles.stepTitle}>Bill Verification</Text>
        <Text style={styles.stepSub}>Upload a utility bill (Electricity, Water, or Internet) to verify your residence.</Text>
        {!billFile ? (
          <TouchableOpacity style={styles.uploadBox} onPress={() => handleUpload('bill')}>
            <View style={styles.uploadIconCircle}><Receipt size={32} /></View>
            <Text style={styles.uploadTitle}>Upload Utility Bill</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.fileCard}>
            <Text style={styles.fileName}>{billFile.name}</Text>
            <TouchableOpacity onPress={() => setBillFile(null)}><Trash2 size={20} color="#ba1a1a" /></TouchableOpacity>
          </View>
        )}
        <View style={styles.buttonGroup}>
          <TouchableOpacity style={styles.backBtn} onPress={() => updateProgress(1)}><Text style={styles.backBtnText}>Previous</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.nextBtn, !billFile && styles.btnDisabled]} onPress={() => saveDraft(3)} disabled={!billFile}><Text style={styles.nextBtnText}>Next</Text></TouchableOpacity>
        </View>
      </View>
    );
  }

  if (step === 3) {
    return (
      <View style={styles.stepContainer}>
        <Text style={styles.stepTitle}>Selfie Enrollment</Text>
        <Text style={styles.stepSub}>Enroll your face to complete identity matching.</Text>
        {!selfieFile ? (
          <TouchableOpacity style={styles.cameraBox} onPress={() => setShowCamera(true)}>
            <View style={styles.cameraIconCircle}><CameraIcon size={32} color="#fff" /></View>
            <Text style={styles.cameraBoxText}>Open Verification Camera</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.fileCard}>
            <Text style={styles.fileName}>Selfie Captured</Text>
            <TouchableOpacity onPress={() => setSelfieFile(null)}><Trash2 size={20} color="#ba1a1a" /></TouchableOpacity>
          </View>
        )}

        <TouchableOpacity style={styles.certifyRow} onPress={() => setAgreed(!agreed)}>
          <View style={[styles.checkbox, agreed && styles.checkboxActive]}>{agreed && <CheckCircle2 size={16} color="#fff" />}</View>
          <Text style={styles.certifyText}>I certify that all details provided are correct and I am the legal owner of the documents.</Text>
        </TouchableOpacity>

        <View style={styles.buttonGroup}>
          <TouchableOpacity style={styles.backBtn} onPress={() => updateProgress(2)}><Text style={styles.backBtnText}>Previous</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.submitBtn, (!agreed || submitting) && styles.btnDisabled]} onPress={handleSubmit} disabled={!agreed || submitting}>
            {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit Final</Text>}
          </TouchableOpacity>
        </View>

        {showCamera && (
          <Modal visible={showCamera} animationType="slide">
             <View style={styles.cameraContainer}>
                <CameraView ref={cameraRef} style={styles.camera} facing="front" />
                <View style={[StyleSheet.absoluteFill, styles.selfieMask]}>
                   <View style={[styles.selfieHole, faceDetected && styles.selfieHoleActive]}>
                      {faceDetected && <Animatable.View animation="pulse" iterationCount="infinite" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,108,73,0.1)' }]} />}
                   </View>
                   <View style={styles.scannerPrompt}>
                      <Text style={styles.scannerPromptText}>{faceDetected ? 'STAY STILL - CAPTURING' : 'CENTER YOUR FACE'}</Text>
                   </View>
                   <TouchableOpacity onPress={() => setShowCamera(false)} style={styles.cameraCancel}><Text style={styles.cameraCancelText}>Cancel</Text></TouchableOpacity>
                </View>
             </View>
          </Modal>
        )}
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  stepContainer: { gap: 24 },
  stepTitle: { fontSize: 28, fontWeight: '800', color: '#191c1e' },
  stepSub: { fontSize: 15, color: '#444651', lineHeight: 22 },
  dropdown: { height: 56, backgroundColor: '#f8f9fb', borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  dropdownText: { fontSize: 15, color: '#191c1e', fontWeight: '600' },
  uploadBox: { borderRadius: 32, borderStyle: 'dashed', borderWidth: 2, borderColor: '#c5c5d3', padding: 40, alignItems: 'center', backgroundColor: '#fff', gap: 12 },
  uploadIconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#f0f3ff', justifyContent: 'center', alignItems: 'center' },
  uploadTitle: { fontSize: 16, fontWeight: '700', color: '#191c1e' },
  fileCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#f3f4f6' },
  fileInfo: { flex: 1 },
  fileName: { fontSize: 15, fontWeight: '700', color: '#191c1e' },
  scanningBox: { backgroundColor: '#fff', padding: 20, borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#edeef0' },
  scanningText: { fontSize: 14, fontWeight: '700', color: '#00236f' },
  scanLine: { width: '100%', height: 2, backgroundColor: '#00236f', position: 'absolute', zIndex: 10 },
  ocrForm: { gap: 16, backgroundColor: '#fff', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#f3f4f6' },
  ocrTitle: { fontSize: 18, fontWeight: '800', color: '#191c1e' },
  ocrSubtitle: { fontSize: 13, color: '#757682', marginBottom: 8, fontWeight: '500' },
  ocrGrid: { flexDirection: 'row', gap: 12 },
  ocrField: { flex: 1, gap: 6 },
  ocrLabel: { fontSize: 11, fontWeight: '800', color: '#00236f', letterSpacing: 1 },
  formInput: { backgroundColor: '#f8f9fb', borderRadius: 12, height: 48, paddingHorizontal: 16, fontSize: 14, borderWidth: 1, borderColor: '#edeef0', color: '#191c1e' },
  buttonGroup: { flexDirection: 'row', gap: 12 },
  nextBtn: { flex: 1, height: 60, borderRadius: 30, backgroundColor: '#00236f', justifyContent: 'center', alignItems: 'center' },
  nextBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  backBtn: { flex: 1, height: 60, borderRadius: 30, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  backBtnText: { color: '#191c1e', fontWeight: '700' },
  submitBtn: { flex: 1, height: 60, borderRadius: 30, backgroundColor: '#006c49', justifyContent: 'center', alignItems: 'center' },
  submitText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  btnDisabled: { opacity: 0.5 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: '#00236f', justifyContent: 'center', alignItems: 'center' },
  checkboxActive: { backgroundColor: '#00236f' },
  certifyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 24 },
  certifyText: { fontSize: 12, color: '#444651', fontWeight: '600', flex: 1, lineHeight: 18 },
  cameraBox: { height: 160, borderRadius: 32, backgroundColor: '#00236f', justifyContent: 'center', alignItems: 'center', gap: 12 },
  cameraIconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  cameraBoxText: { color: '#fff', fontWeight: '700' },
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  selfieMask: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  selfieHole: { width: 280, height: 280, borderRadius: 140, borderWidth: 3, borderColor: '#fff' },
  selfieHoleActive: { borderColor: '#006c49' },
  scannerPrompt: { position: 'absolute', bottom: 120, alignItems: 'center' },
  scannerPromptText: { color: '#fff', fontSize: 15, fontWeight: '700', backgroundColor: 'rgba(0,0,0,0.8)', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20 },
  cameraCancel: { position: 'absolute', bottom: 40, padding: 20 },
  cameraCancelText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, maxHeight: '80%' },
  modalHandle: { width: 40, height: 4, backgroundColor: '#edeef0', borderRadius: 10, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 20, color: '#191c1e' },
  roleOption: { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  roleText: { fontSize: 16, fontWeight: '600', color: '#191c1e' },
  cancelBtn: { marginTop: 12, padding: 16, alignItems: 'center' },
  cancelBtnText: { fontWeight: '700', color: '#00236f' },
});
