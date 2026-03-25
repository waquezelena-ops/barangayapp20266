import React from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  AlertCircle, MapPin, Phone, UserPlus, CheckCircle, 
  ShieldAlert, ChevronRight, Camera, Mic 
} from 'lucide-react-native';
import { IncidentHeaderCard, ResidentIntel, TimelineModule } from '../components/ResponderModules';
import { useResponderView } from '../hooks/useResponderView';

export default function ResponderView({ onBack }: { onBack?: () => void }) {
  const {
    activeAlert, resident, status, loading, incidentLogs,
    handleArrived, handleResolve
  } = useResponderView(onBack);

  if (loading) return null;

  if (!activeAlert || !resident) {
    return (
      <View style={styles.emptyContainer}>
        <ShieldAlert size={64} color="#f3f4f6" />
        <Text style={styles.emptyText}>NO ACTIVE DISPATCHES</Text>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>RETURN TO DASHBOARD</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <View style={styles.barLeft}>
          <AlertCircle size={24} color="#00236f" />
          <Text style={styles.barTitle}>Incident Alert</Text>
        </View>
        <View style={styles.syncStatus}>
          <Text style={styles.syncText}>LOCAL SYNC ACTIVE</Text>
          <View style={styles.syncBar}>
            <View style={styles.syncFill} />
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <IncidentHeaderCard activeAlert={activeAlert} resident={resident} status={status} />

        <TouchableOpacity style={styles.navButton}>
           <View style={styles.navLeft}>
              <View style={styles.navIconBox}>
                 <MapPin size={20} color="#fff" />
              </View>
              <View>
                 <Text style={styles.navLarge}>Open in Maps</Text>
                 <Text style={styles.navSmall}>Estimated Arrival: 4 mins</Text>
              </View>
           </View>
           <ChevronRight size={20} color="rgba(255,255,255,0.4)" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn}>
           <Phone size={20} color="#444651" />
           <Text style={styles.secondaryBtnText}>Call Dispatch Center</Text>
        </TouchableOpacity>

        <ResidentIntel activeAlert={activeAlert} />

        <Text style={styles.sectionTitle}>Evidence Gathering</Text>
        <View style={styles.evidenceGrid}>
           <TouchableOpacity style={styles.evidenceBtn}>
              <Camera size={32} color="#00236f" />
              <Text style={styles.evidenceBtnText}>ATTACH PHOTO</Text>
           </TouchableOpacity>
           <TouchableOpacity style={styles.evidenceBtn}>
              <Mic size={32} color="#00236f" />
              <Text style={styles.evidenceBtnText}>VOICE NOTE</Text>
           </TouchableOpacity>
        </View>

        <TimelineModule incidentLogs={incidentLogs} />
      </ScrollView>

      <View style={styles.bottomNav}>
         <TouchableOpacity 
           style={[styles.statusBtn, status === 'acknowledged' && styles.statusBtnActive]} 
           onPress={handleArrived}
           disabled={status !== 'active'}
         >
            <MapPin size={24} color={status === 'acknowledged' ? '#001d4a' : '#44474e'} />
            <Text style={[styles.statusBtnLabel, status === 'acknowledged' && styles.statusBtnLabelActive]}>Arrived</Text>
         </TouchableOpacity>

         <TouchableOpacity style={styles.statusBtn} onPress={() => Alert.alert('Backup Requested', 'Additional units have been notified.')}>
            <UserPlus size={24} color="#44474e" />
            <Text style={styles.statusBtnLabel}>Backup</Text>
         </TouchableOpacity>

         <TouchableOpacity style={styles.statusBtn} onPress={handleResolve}>
            <CheckCircle size={24} color="#44474e" />
            <Text style={styles.statusBtnLabel}>Resolved</Text>
         </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', padding: 40 },
  emptyText: { fontSize: 16, fontWeight: '800', color: '#c5c5d3', marginTop: 24, letterSpacing: 2 },
  backBtn: { marginTop: 40, paddingHorizontal: 24, paddingVertical: 16, backgroundColor: '#f3f4f6', borderRadius: 16 },
  backBtnText: { fontSize: 12, fontWeight: '800', color: '#00236f' },
  topBar: { height: 64, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, backgroundColor: 'rgba(255,255,255,0.8)', borderBottomWidth: 1, borderBottomColor: '#edeef0' },
  barLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  barTitle: { fontSize: 18, fontWeight: '700', color: '#00236f', letterSpacing: -0.5 },
  syncStatus: { alignItems: 'flex-end' },
  syncText: { fontSize: 10, fontWeight: '800', color: '#006c49', marginBottom: 4 },
  syncBar: { width: 64, height: 4, backgroundColor: '#6cf8bb44', borderRadius: 2, overflow: 'hidden' },
  syncFill: { width: '100%', height: '100%', backgroundColor: '#006c49' },
  content: { padding: 16, paddingBottom: 120 },
  navButton: { backgroundColor: '#00236f', borderRadius: 32, padding: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, shadowColor: '#00236f', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 6 },
  navLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  navIconBox: { width: 48, height: 48, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  navLarge: { color: '#fff', fontSize: 16, fontWeight: '700' },
  navSmall: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2 },
  secondaryBtn: { backgroundColor: '#f3f4f6', borderRadius: 32, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  secondaryBtnText: { fontSize: 15, fontWeight: '700', color: '#444651' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#191c1e', marginBottom: 16, paddingHorizontal: 8 },
  evidenceGrid: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  evidenceBtn: { flex: 1, backgroundColor: '#fff', height: 120, borderRadius: 32, justifyContent: 'center', alignItems: 'center', gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  evidenceBtnText: { fontSize: 10, fontWeight: '800', color: '#191c1e', letterSpacing: 1 },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, backgroundColor: 'rgba(255,255,255,0.95)', borderTopLeftRadius: 32, borderTopRightRadius: 32, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.08, shadowRadius: 24, elevation: 20 },
  statusBtn: { alignItems: 'center', padding: 12 },
  statusBtnActive: { backgroundColor: 'rgba(209, 226, 255, 0.5)', borderRadius: 20, paddingHorizontal: 20 },
  statusBtnLabel: { fontSize: 11, fontWeight: '600', color: '#44474e', marginTop: 4 },
  statusBtnLabelActive: { fontWeight: '700', color: '#001d4a' },
});
