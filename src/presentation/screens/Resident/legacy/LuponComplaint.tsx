import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Animated } from 'react-native';
import { toastService } from '@core/services/toastService';
import { ChevronLeft, ChevronRight, Gavel, User, AlertCircle, Send } from 'lucide-react-native';
import { useAuth } from '@core/context/AuthContext';
import { supabase } from '@core/services/supabase';
import { AudioService } from '@core/services/AudioService';
import { KarmaService } from '@core/services/karmaService';

export default function LuponComplaint({ onBack }: { onBack: () => void }) {
  const { profile } = useAuth();
  const [step, setStep] = useState(1);
  const [respondent, setRespondent] = useState('');
  const [respondentAddress, setRespondentAddress] = useState('');
  const [natureOfComplaint, setNatureOfComplaint] = useState('Personal Dispute');
  const [complaint, setComplaint] = useState('');
  const [loading, setLoading] = useState(false);

  // Page entrance
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const progressAnim = useRef(new Animated.Value(0.33)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const updateProgress = (n: number) => {
    setStep(n);
    Animated.timing(progressAnim, { toValue: n / 3, duration: 400, useNativeDriver: false }).start();
  };

  const handleSubmit = async () => {
    if (!profile || !complaint) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('lupon_complaints').insert({
        complainant_id: profile.id,
        nature_of_complaint: natureOfComplaint,
        respondent_name: respondent,
        respondent_address: respondentAddress,
        complaint_details: complaint,
        status: 'pending',
        created_at: new Date().toISOString()
      });

      if (error) throw error;

      // Award Karma
      await KarmaService.incrementKarma(profile.id, 15);
      
      AudioService.playSuccessSound();
      AudioService.speakFeedback("Your complaint has been filed. Please check your status in 24 to 48 hours.");
      
      toastService.show({ type: 'success', message: 'Complaint Filed', description: 'The Lupon Tagapamayapa will review your case.' });
      onBack();
    } catch (e: any) {
      toastService.show({ type: 'error', message: 'Filing Failed', description: e.message });
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <View>
      <View style={styles.infoCard}>
        <User color="#00236f" size={24} />
        <View style={{ flex: 1 }}>
          <Text style={styles.infoLabel}>COMPLAINANT (YOU)</Text>
          <Text style={styles.infoValue}>{profile?.fullName || 'Resident'}</Text>
          <Text style={styles.infoSub}>{profile?.address?.street}, {profile?.address?.barangay}</Text>
        </View>
      </View>
      
      <View style={styles.warningCard}>
        <AlertCircle color="#ba1a1a" size={20} />
        <Text style={styles.warningText}>Ensure your information is correct before proceeding.</Text>
      </View>
      
      <TouchableOpacity style={styles.nextBtn} onPress={() => updateProgress(2)}>
        <Text style={styles.nextText}>Next: Respondent Details</Text>
        <ChevronRight color="#fff" size={20} />
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Text style={styles.label}>FULL NAME OF RESPONDENT</Text>
      <TextInput
        style={styles.input}
        placeholder="Who are you complaining against?"
        placeholderTextColor="#aaa"
        value={respondent}
        onChangeText={setRespondent}
      />
      
      <Text style={styles.label}>RESPONDENT ADDRESS</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter street or specific location"
        placeholderTextColor="#aaa"
        value={respondentAddress}
        onChangeText={setRespondentAddress}
      />

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => updateProgress(1)}>
          <ChevronLeft color="#00236f" size={20} />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={() => updateProgress(3)} disabled={!respondent}>
          <Text style={styles.nextText}>Next: Complaint Info</Text>
          <ChevronRight color="#fff" size={20} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View>
      <Text style={styles.label}>NATURE OF COMPLAINT</Text>
      <View style={styles.typeGrid}>
        {['Personal Dispute', 'Property Issue', 'Harassment', 'Physical Injury', 'Theft', 'Noise'].map(type => (
          <TouchableOpacity 
            key={type} 
            style={[styles.typeItem, natureOfComplaint === type && styles.typeSelected]}
            onPress={() => setNatureOfComplaint(type)}
          >
            <Text style={[styles.typeText, natureOfComplaint === type && styles.typeTextSelected]}>{type}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>DETAILED DESCRIPTION</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Describe the incident, date, location, and relevant details..."
        placeholderTextColor="#aaa"
        multiline
        numberOfLines={6}
        value={complaint}
        onChangeText={setComplaint}
      />

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => updateProgress(2)}>
          <ChevronLeft color="#00236f" size={20} />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.submitBtn, (!complaint || loading) && styles.disabledBtn]} 
          onPress={handleSubmit} 
          disabled={loading || !complaint}
        >
          {loading ? <ActivityIndicator color="#fff" /> : (
            <>
              <Send color="#fff" size={20} />
              <Text style={styles.submitText}>File Formal Case</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backCircle}>
            <ChevronLeft color="#001d4a" size={24} />
          </TouchableOpacity>
          <View>
            <Text style={styles.pageTitle}>Lupon Sentinel</Text>
            <Text style={styles.pageSub}>STEP {step} OF 3</Text>
          </View>
          <Gavel color="#001d4a" size={28} />
        </View>

        <View style={styles.progressContainer}>
          <Animated.View style={[styles.progressBar, { width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
        </View>

        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}

        <View style={styles.legalNotice}>
          <Text style={styles.legalText}>Filing false reports is punishable by law (Katarungang Pambarangay).</Text>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  scroll: { padding: 24, paddingBottom: 120 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 32 },
  backCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  pageTitle: { fontSize: 22, fontWeight: '900', color: '#001d4a' },
  pageSub: { fontSize: 10, fontWeight: '900', color: '#757682', letterSpacing: 1 },
  progressContainer: { height: 6, backgroundColor: '#e2e8f0', borderRadius: 3, marginBottom: 32 },
  progressBar: { height: '100%', backgroundColor: '#001d4a', borderRadius: 3 },
  infoCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, flexDirection: 'row', gap: 16, borderLeftWidth: 4, borderLeftColor: '#00236f', marginBottom: 16 },
  infoLabel: { fontSize: 10, fontWeight: '900', color: '#757682', letterSpacing: 1 },
  infoValue: { fontSize: 16, fontWeight: '800', color: '#001d4a', marginVertical: 2 },
  infoSub: { fontSize: 12, color: '#444651' },
  warningCard: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff5f5', padding: 12, borderRadius: 12, marginBottom: 32 },
  warningText: { fontSize: 11, color: '#ba1a1a', fontWeight: '600' },
  label: { fontSize: 10, fontWeight: '900', color: '#757682', letterSpacing: 1, marginBottom: 12, marginTop: 4 },
  input: { backgroundColor: '#fff', borderRadius: 16, padding: 16, fontSize: 14, fontWeight: '600', marginBottom: 20, borderWidth: 1, borderColor: '#edeef0', color: '#191c1e' },
  textArea: { minHeight: 120, textAlignVertical: 'top' },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  backBtn: { flex: 1, height: 60, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#cad2ea', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  backText: { color: '#00236f', fontWeight: '800', fontSize: 15 },
  nextBtn: { flex: 2, height: 60, borderRadius: 20, backgroundColor: '#001d4a', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  nextText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  typeItem: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: '#edeef0' },
  typeSelected: { backgroundColor: '#e0f2fe', borderColor: '#0369a1' },
  typeText: { fontSize: 12, color: '#444651', fontWeight: '600' },
  typeTextSelected: { color: '#0369a1', fontWeight: '800' },
  submitBtn: { flex: 2, backgroundColor: '#ba1a1a', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, height: 60, borderRadius: 20, shadowColor: '#ba1a1a', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 8 },
  disabledBtn: { opacity: 0.5 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '900' },
  legalNotice: { marginTop: 32, alignItems: 'center' },
  legalText: { fontSize: 10, color: '#c5c5d3', textAlign: 'center', fontWeight: '600' },
});
