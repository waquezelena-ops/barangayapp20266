import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, 
  Image, KeyboardAvoidingView, Platform, ScrollView, Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, User, ChevronLeft } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import * as Animatable from 'react-native-animatable';
import { FeatureSwitcher } from '../components/FeatureSwitcher';
import { DocumentModule } from '../components/DocumentModule';
import { LuponModule } from '../components/LuponModule';
import { HealthModule } from '../components/HealthModule';
import { DocumentModals } from '../components/DocumentModals';
import { useDocumentRequest } from '../hooks/useDocumentRequest';

interface DocumentRequestProps {
  onBack?: () => void;
  initialMode?: 'documents' | 'lupon' | 'health';
  hideFeatureSwitcher?: boolean;
  hideHeader?: boolean;
}

export default function DocumentRequest({ 
  onBack, 
  initialMode = 'documents',
  hideFeatureSwitcher = false,
  hideHeader = false
}: DocumentRequestProps) {
  const {
    profile, mode, setMode, activeTab, setActiveTab, luponTab, setLuponTab, healthTab, setHealthTab, flowStep, setFlowStep, luponStep, setLuponStep,
    docType, setDocType, submitting, loadingHistory, loadingConfig, loadingHealth, history, luponHistory, healthHistory, healthRecords, inventory, config, queuedItems, stuckItems, occupiedSlots, dailyTotal,
    formData, setFormData, formErrors, paymentMethod, setPaymentMethod, paymentScreenshot, setPaymentScreenshot,
    luponData, setLuponData, luponEvidence, setLuponEvidence, taggedRespondent,
    healthData, setHealthData, prescriptionImage, setPrescriptionImage, recordData, setRecordData,
    showTypePicker, setShowTypePicker, showMedicineModal, setShowMedicineModal, selectedMedicine, setSelectedMedicine, selectedRequest, setSelectedRequest, showDetailsModal, setShowDetailsModal, showLuponModal, setShowLuponModal, showHealthModal, setShowHealthModal, showDocConfirmModal, setShowDocConfirmModal, showLuponConfirmModal, setShowLuponConfirmModal, showNaturePicker, setShowNaturePicker, showHealthServicePicker, setShowHealthServicePicker, showDatePicker, setShowDatePicker, showTimePicker, setShowTimePicker, pickerTarget, setPickerTarget,
    syncing, modalAnim, statusPulseAnim, animateModal,
    updateFormData, validateForm, handleSubmit, handleLuponSubmit, bookAppointment, requestMedicine, uploadHealthRecord, handleCancelRequest, handleClearSyncQueue, pickScreenshot, pickPrescription, pickEvidence, handleTagRespondent
  } = useDocumentRequest(initialMode);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {/* Premium Header */}
        {!hideHeader && (
          <View style={styles.premiumHeader}>
            <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
            <View style={styles.headerLeft}>
              {onBack && (
                <TouchableOpacity onPress={onBack} style={styles.backBtn}>
                  <ChevronLeft size={22} color="#001d4a" />
                </TouchableOpacity>
              )}
              <View style={styles.logoContainer}>
                <Image source={require('@assets/logo_official.png')} style={styles.barangayLogo} />
              </View>
              <View>
                <Text style={styles.headerBranding}>Sun Valley</Text>
                <Text style={styles.headerAppTitle}>Digital Services</Text>
              </View>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.userCard}>
                <View style={styles.avatarBtn}>
                  {profile?.avatar_url ? (
                    <Image source={{ uri: profile.avatar_url }} style={{ width: '100%', height: '100%' }} />
                  ) : (
                    <User size={18} color="#00236f" />
                  )}
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{profile?.fullName?.split(' ')[0] || 'Resident'}</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Feature Switcher */}
        {!hideFeatureSwitcher && (
          <FeatureSwitcher mode={mode} setMode={setMode} setFlowStep={setFlowStep} />
        )}

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
           {mode === 'documents' ? (
              <>
                 <TouchableOpacity style={[styles.tab, activeTab === 'apply' && styles.activeTab]} onPress={() => setActiveTab('apply')}>
                    <Text style={[styles.tabText, activeTab === 'apply' && styles.activeTabText]}>APPLY NEW</Text>
                 </TouchableOpacity>
                 <TouchableOpacity style={[styles.tab, activeTab === 'history' && styles.activeTab]} onPress={() => setActiveTab('history')}>
                    <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>MY REQUESTS</Text>
                 </TouchableOpacity>
              </>
           ) : mode === 'lupon' ? (
              <>
                <TouchableOpacity style={[styles.tab, luponTab === 'apply' && styles.activeTab]} onPress={() => setLuponTab('apply')}>
                    <Text style={[styles.tabText, luponTab === 'apply' && styles.activeTabText]}>FILE COMPLAINT</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, luponTab === 'history' && styles.activeTab]} onPress={() => setLuponTab('history')}>
                    <Text style={[styles.tabText, luponTab === 'history' && styles.activeTabText]}>CASE HISTORY</Text>
                </TouchableOpacity>
              </>
           ) : (
              <>
                <TouchableOpacity style={[styles.tab, healthTab === 'services' && styles.activeTab]} onPress={() => setHealthTab('services')}>
                    <Text style={[styles.tabText, healthTab === 'services' && styles.activeTabText]}>SERVICES</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, healthTab === 'inventory' && styles.activeTab]} onPress={() => setHealthTab('inventory')}>
                    <Text style={[styles.tabText, healthTab === 'inventory' && styles.activeTabText]}>MEDICINES</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, healthTab === 'records' && styles.activeTab]} onPress={() => setHealthTab('records')}>
                    <Text style={[styles.tabText, healthTab === 'records' && styles.activeTabText]}>RECORDS</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, healthTab === 'history' && styles.activeTab]} onPress={() => setHealthTab('history')}>
                    <Text style={[styles.tabText, healthTab === 'history' && styles.activeTabText]}>HISTORY</Text>
                </TouchableOpacity>
              </>
           )}
        </View>

        {/* Main Content Area */}
        <Animatable.View animation="fadeIn" duration={800} style={styles.contentArea}>
          {mode === 'documents' && (
            <DocumentModule 
               activeTab={activeTab} flowStep={flowStep} setFlowStep={setFlowStep} docType={docType} setDocType={setDocType}
               formData={formData} updateFormData={updateFormData} formErrors={formErrors} validateForm={validateForm} config={config}
               paymentMethod={paymentMethod} setPaymentMethod={setPaymentMethod} paymentScreenshot={paymentScreenshot} pickScreenshot={pickScreenshot}
               submitting={submitting} setShowDocConfirmModal={setShowDocConfirmModal} loadingHistory={loadingHistory} history={history}
               queuedItems={queuedItems} stuckItems={stuckItems} handleClearSyncQueue={handleClearSyncQueue}
               setSelectedRequest={setSelectedRequest} setShowDetailsModal={setShowDetailsModal} animateModal={animateModal}
            />
          )}
          {mode === 'lupon' && (
            <LuponModule 
               luponTab={luponTab} luponStep={luponStep} setLuponStep={setLuponStep} profile={profile}
               luponData={luponData} setLuponData={setLuponData} handleTagRespondent={handleTagRespondent} taggedRespondent={taggedRespondent}
               setShowNaturePicker={setShowNaturePicker} setPickerTarget={setPickerTarget} setShowDatePicker={setShowDatePicker} setShowTimePicker={setShowTimePicker}
               luponEvidence={luponEvidence} setLuponEvidence={setLuponEvidence} pickEvidence={pickEvidence}
               setShowLuponConfirmModal={setShowLuponConfirmModal} submitting={submitting} loadingHistory={loadingHistory} luponHistory={luponHistory}
               setSelectedRequest={setSelectedRequest} setShowLuponModal={setShowLuponModal} animateModal={animateModal}
            />
          )}
          {mode === 'health' && (
            <HealthModule 
               healthTab={healthTab} healthData={healthData} setHealthData={setHealthData} setShowHealthServicePicker={setShowHealthServicePicker}
               setPickerTarget={setPickerTarget} setShowDatePicker={setShowDatePicker} setShowTimePicker={setShowTimePicker}
               bookAppointment={bookAppointment} submitting={submitting} inventory={inventory} prescriptionImage={prescriptionImage}
               setHealthTab={setHealthTab} requestMedicine={requestMedicine} recordData={recordData} setRecordData={setRecordData}
               pickPrescription={pickPrescription} uploadHealthRecord={uploadHealthRecord} healthRecords={healthRecords}
               loadingHistory={loadingHistory} healthHistory={healthHistory} setSelectedRequest={setSelectedRequest}
               setShowHealthModal={setShowHealthModal} animateModal={animateModal}
            />
          )}
        </Animatable.View>

        {/* All Modals */}
        <DocumentModals 
           showLuponModal={showLuponModal} setShowLuponModal={setShowLuponModal} selectedRequest={selectedRequest}
           modalAnim={modalAnim} statusPulseAnim={statusPulseAnim} animateModal={animateModal}
           showNaturePicker={showNaturePicker} setShowNaturePicker={setShowNaturePicker} luponData={luponData} setLuponData={setLuponData}
           showHealthServicePicker={showHealthServicePicker} setShowHealthServicePicker={setShowHealthServicePicker}
           healthData={healthData} setHealthData={setHealthData} showDatePicker={showDatePicker} setShowDatePicker={setShowDatePicker}
           showTimePicker={showTimePicker} setShowTimePicker={setShowTimePicker} pickerTarget={pickerTarget} setLuponStep={setLuponStep}
           showDocConfirmModal={showDocConfirmModal} setShowDocConfirmModal={setShowDocConfirmModal} docType={docType} handleSubmit={handleSubmit}
           showLuponConfirmModal={showLuponConfirmModal} setShowLuponConfirmModal={setShowLuponConfirmModal} handleLuponSubmit={handleLuponSubmit}
           showDetailsModal={showDetailsModal} setShowDetailsModal={setShowDetailsModal} handleCancelRequest={handleCancelRequest}
           showHealthModal={showHealthModal} setShowHealthModal={setShowHealthModal}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  premiumHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: 'rgba(255,255,255,0.7)', borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  logoContainer: { width: 32, height: 32, borderRadius: 8, overflow: 'hidden', backgroundColor: '#f0f3ff', padding: 4, justifyContent: 'center', alignItems: 'center' },
  barangayLogo: { width: 22, height: 22, resizeMode: 'contain' },
  headerBranding: { fontSize: 8, fontWeight: '900', color: '#757682', letterSpacing: 1, textTransform: 'uppercase' },
  headerAppTitle: { fontSize: 13, fontWeight: '900', color: '#001d4a' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  userCard: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', padding: 4, paddingRight: 12, borderRadius: 10, borderWidth: 1, borderColor: '#eff0f2', elevation: 2 },
  userInfo: { alignItems: 'flex-start' },
  userName: { fontSize: 11, fontWeight: '800', color: '#00236f', letterSpacing: -0.2 },
  avatarBtn: { width: 24, height: 24, borderRadius: 6, overflow: 'hidden', backgroundColor: '#f8f9fb', justifyContent: 'center', alignItems: 'center' },
  tabContainer: { flexDirection: 'row', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#edeef0' },
  tab: { paddingVertical: 12, marginRight: 20, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  activeTab: { borderBottomColor: '#00236f' },
  tabText: { fontSize: 10, fontWeight: '900', color: '#c5c5d3', letterSpacing: 0.8 },
  activeTabText: { color: '#00236f' },
  contentArea: { flex: 1, backgroundColor: '#fff' }
});
