import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, 
  Animated, StatusBar, Platform, KeyboardAvoidingView 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Cloud } from 'lucide-react-native';
import { useAuth } from '@core/context/AuthContext';
import { VerificationStatus } from '../components/VerificationStatus';
import { VerificationSteps } from '../components/VerificationSteps';
import { useIdentityVerification } from '../hooks/useIdentityVerification';

export default function IdentityVerification({ onBack, onSuccess }: { onBack: () => void; onSuccess?: () => void }) {
  const { profile } = useAuth();
  const {
    step, idType, setIdType, idFile, setIdFile, billFile, setBillFile, selfieFile, setSelfieFile,
    showCamera, setShowCamera, faceDetected, scanningStatus, isScanning, showExtractedForm, 
    verificationResult, currentStatus, setCurrentStatus, agreed, setAgreed, submitting, 
    loadingDraft, showIdDropdown, setShowIdDropdown, showDatePicker, setShowDatePicker,
    extractedDetails, setExtractedDetails, progressAnim, cameraRef,
    saveDraft, updateProgress, handleUpload, handleSubmit
  } = useIdentityVerification(profile, onBack);

  if (loadingDraft) return (
    <View style={[styles.container, styles.center]}>
      <Text style={styles.loadingText}>Loading application...</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.topHeader}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ChevronLeft size={28} color="#191c1e" />
          </TouchableOpacity>
          <Text style={styles.topHeaderTitle}>Identity Verification</Text>
          <View style={styles.headerRight}>
            <View style={styles.syncBadge}>
              <Cloud size={12} color="#00236f" />
              <Text style={styles.syncText}>DRAFT</Text>
            </View>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {currentStatus !== 'none' ? (
            <VerificationStatus 
              currentStatus={currentStatus} 
              verificationResult={verificationResult} 
              onBack={onBack} 
              onRestart={() => { updateProgress(1); setCurrentStatus('none'); }} 
            />
          ) : (
            <>
              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <Text style={styles.stepText}>STEP {step} OF 3</Text>
                  <Text style={styles.stepLabel}>
                    {step === 1 ? 'ID Verification' : step === 2 ? 'Bill Verification' : 'Selfie Enrollment'}
                  </Text>
                </View>
                <View style={styles.progressBarBg}>
                  <Animated.View style={[styles.progressBarFill, { width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
                </View>
              </View>

              <VerificationSteps 
                step={step} idType={idType} setIdType={setIdType} idFile={idFile} setIdFile={setIdFile}
                billFile={billFile} setBillFile={setBillFile} selfieFile={selfieFile} setSelfieFile={setSelfieFile}
                showIdDropdown={showIdDropdown} setShowIdDropdown={setShowIdDropdown} isScanning={isScanning}
                scanningStatus={scanningStatus} showExtractedForm={showExtractedForm} extractedDetails={extractedDetails}
                setExtractedDetails={setExtractedDetails} showDatePicker={showDatePicker} setShowDatePicker={setShowDatePicker}
                saveDraft={saveDraft} updateProgress={updateProgress} handleUpload={handleUpload}
                showCamera={showCamera} setShowCamera={setShowCamera} cameraRef={cameraRef} faceDetected={faceDetected}
                agreed={agreed} setAgreed={setAgreed} submitting={submitting} handleSubmit={handleSubmit}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  center: { justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 15, color: '#757682', fontWeight: '600' },
  topHeader: { height: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', backgroundColor: '#fff' },
  backButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  topHeaderTitle: { fontSize: 18, fontWeight: '800', color: '#191c1e' },
  headerRight: { width: 80, alignItems: 'flex-end' },
  syncBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#f0f3ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  syncText: { fontSize: 10, fontWeight: '900', color: '#00236f' },
  scroll: { flexGrow: 1, padding: 24, paddingBottom: 60 },
  progressSection: { marginBottom: 32 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12 },
  stepText: { fontSize: 12, fontWeight: '800', color: '#00236f', letterSpacing: 1 },
  stepLabel: { fontSize: 12, fontWeight: '600', color: '#757682' },
  progressBarBg: { height: 6, backgroundColor: '#edeef0', borderRadius: 100 },
  progressBarFill: { height: '100%', backgroundColor: '#00236f', borderRadius: 100 },
});
