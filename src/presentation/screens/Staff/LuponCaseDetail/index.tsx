import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Animatable from 'react-native-animatable';
import { FileText } from 'lucide-react-native';
import { LuponCase } from '@core/services/mockDb';

// New Modular UI Components
import { 
  CaseHeader, 
  CaseStatusCard, 
  CaseScheduleGrid, 
  CasePartiesInvolved, 
  CaseAuditTrail 
} from '../components/LuponCaseDetailModules';

export default function LuponCaseDetail({ caseData, onBack }: { caseData: LuponCase, onBack: () => void }) {
  const handleExport = () => {
    Alert.alert('PDF Generated', 'Mediation Notice has been generated and saved to your device.');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <CaseHeader onBack={onBack} onExport={handleExport} />

      <Animatable.View animation="fadeIn" duration={800} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          <CaseStatusCard caseData={caseData} />
          <CaseScheduleGrid caseData={caseData} />
          <CasePartiesInvolved caseData={caseData} />
          <CaseAuditTrail caseData={caseData} />
        </ScrollView>
      </Animatable.View>

      {/* Primary Actions */}
      <View style={styles.bottomActions}>
         <BlurView intensity={90} style={StyleSheet.absoluteFill} tint="light" />
         <TouchableOpacity style={styles.primaryBtn} onPress={handleExport}>
            <FileText size={20} color="#fff" />
            <Text style={styles.primaryBtnText}>GENERATE OFFICIAL NOTICE</Text>
         </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  content: { padding: 20, paddingBottom: 100 },
  bottomActions: { 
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
  primaryBtn: { height: 56, backgroundColor: '#00236f', borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
  primaryBtnText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.5 },
});
