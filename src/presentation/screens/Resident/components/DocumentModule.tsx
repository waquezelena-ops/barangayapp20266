import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, StyleSheet, Image } from 'react-native';
import { 
  ShieldCheck, Home, HeartHandshake, UserCheck, Store, HardHat, FileText, 
  ChevronRight, BadgeCheck, CreditCard, Wallet, ImageIcon, Clock, AlertCircle, Trash2
} from 'lucide-react-native';
import { DocType } from '@presentation/screens/Resident/hooks/useDocumentApplication';

interface Props {
  activeTab: 'apply' | 'history';
  flowStep: number;
  setFlowStep: (s: number) => void;
  docType: DocType;
  setDocType: (t: DocType) => void;
  formData: any;
  updateFormData: (field: string, value: string) => void;
  formErrors: Record<string, string>;
  validateForm: () => boolean;
  config: any;
  paymentMethod: 'Cash on Pickup' | 'E-Wallet';
  setPaymentMethod: (m: 'Cash on Pickup' | 'E-Wallet') => void;
  paymentScreenshot: string | null;
  pickScreenshot: () => void;
  submitting: boolean;
  setShowDocConfirmModal: (v: boolean) => void;
  loadingHistory: boolean;
  history: any[];
  queuedItems: any[];
  stuckItems: any[];
  handleClearSyncQueue: () => void;
  setSelectedRequest: (r: any) => void;
  setShowDetailsModal: (v: boolean) => void;
  animateModal: (v: boolean) => void;
}

export const DocumentModule: React.FC<Props> = ({ 
  activeTab, flowStep, setFlowStep, docType, setDocType, formData, updateFormData, 
  formErrors, validateForm, config, paymentMethod, setPaymentMethod, paymentScreenshot, pickScreenshot,
  submitting, setShowDocConfirmModal, loadingHistory, history, queuedItems, stuckItems, 
  handleClearSyncQueue, setSelectedRequest, setShowDetailsModal, animateModal
}) => {
  const documentTypes: DocType[] = [
    'Barangay Clearance',
    'Certificate of Residency',
    'Certificate of Indigency',
    'Barangay ID',
    'Business Clearance/Permit',
    'Construction Clearance'
  ];

  const renderFormFields = () => {
    switch (docType) {
      case 'Barangay Clearance':
        return (
          <>
            <Text style={styles.inputLabel}>PURPOSE OF CLEARANCE <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, formErrors.purpose && styles.inputError]}
              placeholder="e.g. Job Application, NBI Clearance"
              value={formData.purpose || ''}
              onChangeText={(v) => updateFormData('purpose', v)}
            />
            {formErrors.purpose && <Text style={styles.errorText}>{formErrors.purpose}</Text>}
            <Text style={styles.inputLabel}>CEDULA (CTC) NUMBER</Text>
            <TextInput
              style={styles.input}
              placeholder="Optional but recommended"
              value={formData.cedula || ''}
              onChangeText={(v) => updateFormData('cedula', v)}
            />
          </>
        );
      case 'Certificate of Residency':
        return (
          <>
            <Text style={styles.inputLabel}>PURPOSE <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, formErrors.purpose && styles.inputError]}
              placeholder="e.g. Proof of Residence for Bank"
              value={formData.purpose || ''}
              onChangeText={(v) => updateFormData('purpose', v)}
            />
            {formErrors.purpose && <Text style={styles.errorText}>{formErrors.purpose}</Text>}
            <Text style={styles.inputLabel}>YEARS OF RESIDENCY <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, formErrors.years && styles.inputError]}
              placeholder="Estimate if unsure"
              keyboardType="numeric"
              value={formData.years || ''}
              onChangeText={(v) => updateFormData('years', v)}
            />
            {formErrors.years && <Text style={styles.errorText}>{formErrors.years}</Text>}
          </>
        );
      case 'Certificate of Indigency':
        return (
          <>
            <Text style={styles.inputLabel}>PURPOSE <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, formErrors.purpose && styles.inputError]}
              placeholder="e.g. DSWD Financial Assistance"
              value={formData.purpose || ''}
              onChangeText={(v) => updateFormData('purpose', v)}
            />
            {formErrors.purpose && <Text style={styles.errorText}>{formErrors.purpose}</Text>}
            <Text style={styles.inputLabel}>REASON FOR REQUEST <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, styles.textArea, formErrors.reason && styles.inputError]}
              placeholder="Briefly describe your situation"
              multiline
              numberOfLines={4}
              value={formData.reason || ''}
              onChangeText={(v) => updateFormData('reason', v)}
            />
            {formErrors.reason && <Text style={styles.errorText}>{formErrors.reason}</Text>}
          </>
        );
      case 'Barangay ID':
        return (
          <>
            <Text style={styles.inputLabel}>EMERGENCY CONTACT NAME <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, formErrors.emergencyContact && styles.inputError]}
              placeholder="Full Name"
              value={formData.emergencyContact || ''}
              onChangeText={(v) => updateFormData('emergencyContact', v)}
            />
            {formErrors.emergencyContact && <Text style={styles.errorText}>{formErrors.emergencyContact}</Text>}
            <Text style={styles.inputLabel}>EMERGENCY CONTACT PHONE <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, formErrors.emergencyPhone && styles.inputError]}
              placeholder="09xx xxx xxxx"
              keyboardType="phone-pad"
              value={formData.emergencyPhone || ''}
              onChangeText={(v) => updateFormData('emergencyPhone', v)}
            />
            {formErrors.emergencyPhone && <Text style={styles.errorText}>{formErrors.emergencyPhone}</Text>}
          </>
        );
      case 'Business Clearance/Permit':
        return (
          <>
            <Text style={styles.inputLabel}>BUSINESS NAME <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, formErrors.businessName && styles.inputError]}
              placeholder="Trade Name"
              value={formData.businessName || ''}
              onChangeText={(v) => updateFormData('businessName', v)}
            />
            {formErrors.businessName && <Text style={styles.errorText}>{formErrors.businessName}</Text>}
            <Text style={styles.inputLabel}>NATURE OF BUSINESS <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, formErrors.nature && styles.inputError]}
              placeholder="e.g. Sari-sari Store, Retail"
              value={formData.nature || ''}
              onChangeText={(v) => updateFormData('nature', v)}
            />
            {formErrors.nature && <Text style={styles.errorText}>{formErrors.nature}</Text>}
            <Text style={styles.inputLabel}>BUSINESS ADDRESS <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, formErrors.address && styles.inputError]}
              placeholder="Complete unit/lot number"
              value={formData.address || ''}
              onChangeText={(v) => updateFormData('address', v)}
            />
            {formErrors.address && <Text style={styles.errorText}>{formErrors.address}</Text>}
          </>
        );
      case 'Construction Clearance':
        return (
          <>
            <Text style={styles.inputLabel}>TYPE OF CONSTRUCTION <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
              style={[styles.input, formErrors.constructionType && styles.inputError]}
              placeholder="e.g. Residential Renovation"
              value={formData.constructionType || ''}
              onChangeText={(v) => updateFormData('constructionType', v)}
            />
            {formErrors.constructionType && <Text style={styles.errorText}>{formErrors.constructionType}</Text>}
            <Text style={styles.inputLabel}>PROJECT LOCATION <Text style={styles.requiredStar}>*</Text></Text>
            <TextInput
               style={[styles.input, formErrors.location && styles.inputError]}
              placeholder="Lot and Block Number"
              value={formData.location || ''}
              onChangeText={(v) => updateFormData('location', v)}
            />
            {formErrors.location && <Text style={styles.errorText}>{formErrors.location}</Text>}
          </>
        );
      default:
        return null;
    }
  };

  if (activeTab === 'apply') {
    return (
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Progress Indicator */}
        <View style={styles.progressHeader}>
           <View style={[styles.progressStep, flowStep >= 0 && styles.progressStepActive]}>
              <Text style={[styles.progressNum, flowStep >= 0 && styles.progressNumActive]}>1</Text>
              <Text style={styles.progressLabel}>Select</Text>
           </View>
           <View style={styles.progressLine} />
           <View style={[styles.progressStep, flowStep >= 1 && styles.progressStepActive]}>
              <Text style={[styles.progressNum, flowStep >= 1 && styles.progressNumActive]}>2</Text>
              <Text style={styles.progressLabel}>Form</Text>
           </View>
           <View style={styles.progressLine} />
           <View style={[styles.progressStep, flowStep >= 2 && styles.progressStepActive]}>
              <Text style={[styles.progressNum, flowStep >= 2 && styles.progressNumActive]}>3</Text>
              <Text style={styles.progressLabel}>Payment</Text>
           </View>
        </View>

        {flowStep === 0 ? (
           <View style={{ gap: 12 }}>
              <Text style={styles.sectionLabel}>AVAILABLE SERVICES</Text>
              {documentTypes.map((type) => (
                 <TouchableOpacity 
                    key={type} 
                    style={[styles.typeCard, docType === type && styles.typeCardActive]}
                    onPress={() => { setDocType(type); setFlowStep(1); updateFormData('clear', ''); }}
                 >
                    <View style={[styles.typeIconBox, docType === type && styles.typeIconBoxActive]}>
                       {type === 'Barangay Clearance' ? <ShieldCheck size={22} color={docType === type ? '#fff' : '#00236f'} /> :
                        type === 'Certificate of Residency' ? <Home size={22} color={docType === type ? '#fff' : '#00236f'} /> :
                        type === 'Certificate of Indigency' ? <HeartHandshake size={22} color={docType === type ? '#fff' : '#00236f'} /> :
                        type === 'Barangay ID' ? <UserCheck size={22} color={docType === type ? '#fff' : '#00236f'} /> :
                        type === 'Business Clearance/Permit' ? <Store size={22} color={docType === type ? '#fff' : '#00236f'} /> :
                        type === 'Construction Clearance' ? <HardHat size={22} color={docType === type ? '#fff' : '#00236f'} /> :
                        <FileText size={22} color={docType === type ? '#fff' : '#00236f'} />}
                    </View>
                    <View style={{ flex: 1 }}>
                       <Text style={[styles.typeCardTitle, docType === type && styles.typeCardTitleActive]}>{type}</Text>
                       <Text style={styles.typeCardFee}>₱{config?.document_fees?.[type] || 0} Processing Fee</Text>
                    </View>
                    <ChevronRight size={20} color="#757682" />
                 </TouchableOpacity>
              ))}
           </View>
        ) : flowStep === 1 ? (
           <View style={styles.formContainer}>
              <View style={styles.formCard}>
                 <View style={styles.bentoHeader}>
                    <Text style={[styles.bentoTitle, { fontSize: 20 }]}>{docType}</Text>
                    <Text style={styles.bentoSubtitle}>Please fill up the required fields below.</Text>
                 </View>
                 {renderFormFields()}
              </View>
              <View style={styles.mainActions}>
                 <TouchableOpacity style={[styles.cancelBtn, { flex: 1 }]} onPress={() => setFlowStep(0)}>
                    <Text style={styles.cancelBtnText}>Back</Text>
                 </TouchableOpacity>
                 <TouchableOpacity style={[styles.submitBtn, { flex: 2 }]} onPress={() => { if (validateForm()) setFlowStep(2); }}>
                    <Text style={styles.submitBtnText}>Review & Pay</Text>
                    <BadgeCheck size={20} color="#fff" />
                 </TouchableOpacity>
              </View>
           </View>
        ) : flowStep === 2 ? (
           <View style={styles.summaryContainer}>
              <View style={styles.summaryCard}>
                 <View style={styles.summaryHeader}>
                    <Text style={styles.summaryTitle}>Review Your Request</Text>
                    <TouchableOpacity onPress={() => setFlowStep(1)}>
                       <Text style={styles.editBtn}>EDIT</Text>
                    </TouchableOpacity>
                 </View>
                 <View style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>DOCUMENT TYPE</Text>
                    <Text style={styles.summaryValue}>{docType}</Text>
                 </View>
                 <View style={styles.summaryDivider} />
                 <View style={styles.feeSection}>
                    <View style={styles.summaryItem}>
                       <Text style={styles.summaryLabel}>SERVICE FEE</Text>
                       <Text style={styles.summaryValue}>₱ {(config?.document_fees?.[docType] || 0).toFixed(2)}</Text>
                    </View>
                 </View>
                 
                 <View style={{ marginTop: 24 }}>
                    <Text style={styles.formSectionTitle}>MODE OF PAYMENT</Text>
                    <TouchableOpacity 
                       style={[styles.paymentOption, paymentMethod === 'Cash on Pickup' && styles.paymentOptionActive]}
                       onPress={() => setPaymentMethod('Cash on Pickup')}
                    >
                       <View style={[styles.optionIcon, { backgroundColor: '#f0fdf4' }]}><CreditCard size={18} color="#166534" /></View>
                       <View style={{ flex: 1 }}>
                          <Text style={styles.optionTitle}>Cash Upon Pick-up</Text>
                          <Text style={styles.optionSub}>Pay at the Barangay Hall when you get your document.</Text>
                       </View>
                       <View style={[styles.radio, paymentMethod === 'Cash on Pickup' && styles.radioActive]}>
                          {paymentMethod === 'Cash on Pickup' && <View style={styles.radioInner} />}
                       </View>
                    </TouchableOpacity>
                    <TouchableOpacity 
                       style={[styles.paymentOption, paymentMethod === 'E-Wallet' && styles.paymentOptionActive]}
                       onPress={() => setPaymentMethod('E-Wallet')}
                    >
                       <View style={[styles.optionIcon, { backgroundColor: '#eff6ff' }]}><Wallet size={18} color="#1e40af" /></View>
                       <View style={{ flex: 1 }}>
                          <Text style={styles.optionTitle}>E-Wallet Payment</Text>
                          <Text style={styles.optionSub}>GCash / Maya. Pay now and upload receipt.</Text>
                       </View>
                       <View style={[styles.radio, paymentMethod === 'E-Wallet' && styles.radioActive]}>
                          {paymentMethod === 'E-Wallet' && <View style={styles.radioInner} />}
                       </View>
                    </TouchableOpacity>
                 </View>
              </View>
               <TouchableOpacity 
                  style={styles.submitBtn} 
                  onPress={() => paymentMethod === 'E-Wallet' ? setFlowStep(3) : setShowDocConfirmModal(true)}
               >
                 <Text style={styles.submitBtnText}>
                    {paymentMethod === 'E-Wallet' ? 'Proceed to Payment' : 'Confirm & Apply'}
                 </Text>
                 <ChevronRight size={20} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.cancelBtn, { marginTop: 12 }]} onPress={() => setFlowStep(1)}>
                 <Text style={styles.cancelBtnText}>Back to Form</Text>
              </TouchableOpacity>
           </View>
        ) : (
           <View style={styles.summaryContainer}>
              <View style={styles.formCard}>
                 <Text style={styles.formSectionTitle}>PAYMENT INSTRUCTIONS</Text>
                 {config?.ewallet_qr_url ? (
                    <View style={styles.qrContainer}>
                       <Image source={{ uri: config.ewallet_qr_url }} style={styles.qrImage} resizeMode="contain" />
                       <Text style={styles.qrLabel}>BARANGAY OFFICIAL QR</Text>
                    </View>
                 ) : (
                    <View style={styles.noQrPlate}>
                       <Text style={styles.noQrText}>QR Code not yet set by Admin.</Text>
                    </View>
                 )}
              </View>
              <View style={styles.formCard}>
                 <Text style={styles.formSectionTitle}>UPLOAD PROOF</Text>
                 {paymentScreenshot ? (
                    <View style={styles.previewContainer}>
                       <Image source={{ uri: paymentScreenshot }} style={styles.previewImage} />
                       <TouchableOpacity style={styles.changeImgBtn} onPress={pickScreenshot}>
                          <Text style={styles.changeImgText}>Change Screenshot</Text>
                       </TouchableOpacity>
                    </View>
                 ) : (
                    <TouchableOpacity style={styles.uploadBox} onPress={pickScreenshot}>
                       <ImageIcon size={32} color="#757682" />
                       <Text style={styles.uploadTitle}>Tap to Upload Receipt</Text>
                    </TouchableOpacity>
                 )}
              </View>
              <TouchableOpacity 
                 style={[styles.submitBtn, (!paymentScreenshot || submitting) && styles.disabledBtn]} 
                 onPress={() => setShowDocConfirmModal(true)}
                 disabled={!paymentScreenshot || submitting}
               >
                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Submit Application</Text>}
              </TouchableOpacity>
           </View>
        )}
      </ScrollView>
    );
  }

  return (
    <View style={styles.content}>
      {loadingHistory ? (
        <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#001d4a" /></View>
      ) : history.length === 0 && queuedItems.length === 0 ? (
        <View style={styles.emptyContainer}>
           <Clock size={48} color="#edeef0" />
           <Text style={styles.emptyTitle}>No Request History</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
           {stuckItems.length > 0 && (
             <View style={styles.syncAlertSection}>
                <View style={styles.syncAlertInfo}>
                   <AlertCircle size={20} color="#ba1a1a" />
                   <Text style={styles.syncAlertText}>Stuck Syncs (48h+ detected)</Text>
                </View>
                <TouchableOpacity style={styles.clearSyncBtn} onPress={handleClearSyncQueue}>
                   <Trash2 size={16} color="#ba1a1a" />
                   <Text style={styles.clearSyncText}>Clear All</Text>
                </TouchableOpacity>
             </View>
           )}
           {history.map(item => (
             <TouchableOpacity key={item.id} style={styles.historyCard} onPress={() => { setSelectedRequest(item); setShowDetailsModal(true); animateModal(true); }}>
               <View style={styles.historyCardHeader}>
                  <View style={[styles.historyIconBox, { backgroundColor: (item.status === 'claimed' || item.status === 'ready') ? '#e6fcf5' : '#f0f3ff' }]}>
                     <FileText size={18} color={(item.status === 'claimed' || item.status === 'ready') ? '#007a5e' : '#00236f'} />
                  </View>
                  <View style={styles.historyInfo}>
                     <Text style={styles.historyType}>{item.type}</Text>
                     <Text style={styles.historyDate}>{new Date(item.date || item.created_at).toLocaleDateString()}</Text>
                  </View>
                  <View style={[styles.statusBadge, (item.status === 'claimed' || item.status === 'ready') ? styles.statusSuccess : styles.statusPending]}>
                     <Text style={[styles.statusText, (item.status === 'claimed' || item.status === 'ready') ? styles.textSuccess : styles.textPending]}>
                        {item.status?.toUpperCase().replace('_', ' ')}
                     </Text>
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
  progressHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 24, paddingHorizontal: 10 },
  progressStep: { alignItems: 'center', width: 60 },
  progressLine: { flex: 0.8, height: 2, backgroundColor: '#edeef0', marginTop: -20 },
  progressNum: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#f1f5f9', textAlign: 'center', lineHeight: 32, fontSize: 13, fontWeight: '800', color: '#64748b' },
  progressStepActive: { },
  progressNumActive: { backgroundColor: '#00236f', color: '#fff' },
  progressLabel: { fontSize: 10, fontWeight: '700', color: '#64748b', marginTop: 8, textAlign: 'center' },
  sectionLabel: { fontSize: 11, fontWeight: '900', color: '#757682', letterSpacing: 1.5, marginBottom: 16 },
  typeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 18, marginBottom: 12, borderWidth: 1, borderColor: '#f1f5f9' },
  typeCardActive: { borderColor: '#00236f', backgroundColor: '#f8faff' },
  typeIconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  typeIconBoxActive: { backgroundColor: '#00236f' },
  typeCardTitle: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  typeCardTitleActive: { color: '#00236f' },
  typeCardFee: { fontSize: 12, color: '#64748b', fontWeight: '600', marginTop: 2 },
  formContainer: { flex: 1 },
  formCard: { backgroundColor: '#fff', padding: 20, borderRadius: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  bentoHeader: { marginBottom: 20 },
  bentoTitle: { fontSize: 18, fontWeight: '900', color: '#001d4a' },
  bentoSubtitle: { fontSize: 12, color: '#757682', fontWeight: '500', marginTop: 4 },
  inputLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 8, marginTop: 16 },
  requiredStar: { color: '#ba1a1a' },
  input: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: '#1e293b' },
  inputError: { borderColor: '#ba1a1a' },
  textArea: { height: 100, textAlignVertical: 'top' },
  errorText: { color: '#ba1a1a', fontSize: 11, fontWeight: '700', marginTop: 4 },
  mainActions: { flexDirection: 'row', gap: 12, marginTop: 12 },
  cancelBtn: { paddingVertical: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  cancelBtnText: { color: '#64748b', fontSize: 14, fontWeight: '800' },
  submitBtn: { backgroundColor: '#00236f', paddingVertical: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  submitBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  summaryContainer: { flex: 1 },
  summaryCard: { backgroundColor: '#fff', padding: 20, borderRadius: 22, marginBottom: 16 },
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  summaryTitle: { fontSize: 16, fontWeight: '900', color: '#0f172a' },
  editBtn: { fontSize: 11, fontWeight: '900', color: '#00236f', letterSpacing: 0.5 },
  summaryItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 },
  summaryLabel: { fontSize: 11, fontWeight: '700', color: '#64748b' },
  summaryValue: { fontSize: 13, fontWeight: '800', color: '#1e293b' },
  summaryDivider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 12 },
  feeSection: { marginTop: 4 },
  formSectionTitle: { fontSize: 10, fontWeight: '900', color: '#94a3b8', letterSpacing: 1.5, marginBottom: 16 },
  paymentOption: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 16, backgroundColor: '#f8fafc', marginBottom: 10, borderWidth: 1, borderColor: '#f1f5f9' },
  paymentOptionActive: { borderColor: '#00236f', backgroundColor: '#f0f5ff' },
  optionIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  optionTitle: { fontSize: 13, fontWeight: '800', color: '#1e293b' },
  optionSub: { fontSize: 10, color: '#64748b', fontWeight: '500', marginTop: 1 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#cbd5e1', justifyContent: 'center', alignItems: 'center' },
  radioActive: { borderColor: '#00236f' },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#00236f' },
  qrContainer: { alignItems: 'center', padding: 16 },
  qrImage: { width: 220, height: 220, marginBottom: 12 },
  qrLabel: { fontSize: 11, fontWeight: '900', color: '#0f172a' },
  noQrPlate: { height: 200, backgroundColor: '#f1f5f9', borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed', borderWidth: 2, borderColor: '#cbd5e1' },
  noQrText: { fontSize: 12, color: '#64748b', fontWeight: '600' },
  previewContainer: { alignItems: 'center' },
  previewImage: { width: '100%', height: 300, borderRadius: 16 },
  changeImgBtn: { marginTop: 12, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10, backgroundColor: '#f1f5f9' },
  changeImgText: { fontSize: 12, fontWeight: '800', color: '#00236f' },
  uploadBox: { height: 160, backgroundColor: '#f8fafc', borderRadius: 16, borderStyle: 'dashed', borderWidth: 2, borderColor: '#cbd5e1', justifyContent: 'center', alignItems: 'center', gap: 10 },
  uploadTitle: { fontSize: 13, fontWeight: '800', color: '#64748b' },
  disabledBtn: { opacity: 0.5 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', opacity: 0.5 },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: '#64748b', marginTop: 12 },
  syncAlertSection: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff1f0', padding: 12, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#ffa39e' },
  syncAlertInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  syncAlertText: { fontSize: 12, fontWeight: '700', color: '#cf1322' },
  clearSyncBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  clearSyncText: { fontSize: 11, fontWeight: '800', color: '#cf1322' },
  historyCard: { backgroundColor: '#fff', borderRadius: 20, marginBottom: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 6, elevation: 1 },
  historyCardHeader: { flexDirection: 'row', alignItems: 'center' },
  historyIconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  historyInfo: { flex: 1, marginLeft: 14 },
  historyType: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  historyDate: { fontSize: 11, color: '#64748b', fontWeight: '600', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  statusSuccess: { backgroundColor: '#e6fcf5' },
  statusPending: { backgroundColor: '#fff7e6' },
  statusText: { fontSize: 10, fontWeight: '900' },
  textSuccess: { color: '#007a5e' },
  textPending: { color: '#d46b08' },
});
