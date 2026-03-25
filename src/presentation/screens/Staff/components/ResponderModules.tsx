import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView 
} from 'react-native';
import { 
  Stethoscope, Info, Camera, Mic, ChevronRight, 
  NavIcon 
} from 'lucide-react-native';

export const IncidentHeaderCard: React.FC<{ activeAlert: any; resident: any; status: string }> = ({ 
  activeAlert, resident, status 
}) => (
  <View style={styles.incidentCard}>
    <View style={styles.priorityLabel}>
       <Text style={styles.priorityText}>PRIORITY 1</Text>
    </View>
    <View style={styles.incidentInfo}>
       <View style={styles.typeRow}>
          <Stethoscope size={16} color="#ba1a1a" />
          <Text style={styles.typeText}>{activeAlert.category || 'General'} Emergency</Text>
       </View>
       <Text style={styles.nameText}>{resident?.fullname || resident?.fullName || 'Resident'}</Text>
       <Text style={styles.subText}>{activeAlert.location_address || 'Home Address'}</Text>
    </View>
    <View style={styles.statusRow}>
       <View style={[styles.badge, { backgroundColor: status === 'active' ? '#ffdad6' : '#dce1ff' }]}>
          <Text style={[styles.badgeText, { color: status === 'active' ? '#ba1a1a' : '#00164e' }]}>
            {status === 'active' ? 'PENDING' : 'ACKNOWLEDGED'}
          </Text>
       </View>
       <View style={[styles.badge, { backgroundColor: '#6cf8bb' }]}>
          <View style={[styles.dot, { backgroundColor: '#006c49' }]} />
          <Text style={[styles.badgeText, { color: '#002113' }]}>En Route</Text>
       </View>
    </View>
  </View>
);

export const ResidentIntel: React.FC<{ activeAlert: any }> = ({ activeAlert }) => (
  <View style={styles.intelCard}>
     <View style={styles.intelHeader}>
        <Text style={styles.intelTitle}>Resident Intelligence</Text>
        <Info size={18} color="#444651" />
     </View>
     <View style={styles.intelRow}>
        <View style={styles.intelBox}>
           <Text style={styles.intelLabel}>KNOWN CONDITIONS</Text>
           <Text style={styles.intelVal}>Type 2 Diabetes, Hypertension</Text>
        </View>
        <View style={styles.intelBox}>
           <Text style={styles.intelLabel}>ALLERGIES</Text>
           <Text style={[styles.intelVal, { color: '#ba1a1a' }]}>Penicillin</Text>
        </View>
     </View>
     <View style={styles.triggerCard}>
        <Text style={styles.intelLabel}>INITIAL TRIGGER MESSAGE</Text>
        <Text style={styles.triggerText}>"{activeAlert.statement || 'Unable to stand, chest tightness, alone at home.'}"</Text>
     </View>
  </View>
);

export const TimelineModule: React.FC<{ incidentLogs: any[] }> = ({ incidentLogs }) => (
  <View style={styles.timelineModule}>
     <Text style={styles.intelLabel}>INCIDENT LIFECYCLE</Text>
     <View style={styles.timelineLineContainer}>
        {incidentLogs.map((log, idx) => (
          <View key={log.id} style={styles.timelineRow}>
             <View style={styles.timelineLeft}>
                <View style={[styles.timelineDot, { backgroundColor: idx === incidentLogs.length - 1 ? '#ba1a1a' : '#006c49' }]} />
                {idx !== incidentLogs.length - 1 && <View style={styles.vLine} />}
             </View>
             <View style={styles.timelineRight}>
                <Text style={styles.logTitle}>{log.action.toUpperCase()}</Text>
                <Text style={styles.logDesc}>{log.notes}</Text>
                <Text style={styles.logTime}>{new Date(log.created_at).toLocaleTimeString()}</Text>
             </View>
          </View>
        ))}
        {incidentLogs.length === 0 && <Text style={styles.emptyTimeline}>Telemetry active... Waiting for updates.</Text>}
     </View>
  </View>
);

const styles = StyleSheet.create({
  incidentCard: { backgroundColor: '#fff', borderRadius: 32, padding: 24, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2, position: 'relative', overflow: 'hidden' },
  priorityLabel: { position: 'absolute', top: 12, right: 12, backgroundColor: '#ba1a1a', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  priorityText: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  incidentInfo: { marginBottom: 20 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  typeText: { fontSize: 14, fontWeight: '600', color: '#444651' },
  nameText: { fontSize: 32, fontWeight: '800', color: '#191c1e', letterSpacing: -1 },
  subText: { fontSize: 16, color: '#444651', marginTop: 4 },
  statusRow: { flexDirection: 'row', gap: 12 },
  badge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
  badgeText: { fontSize: 13, fontWeight: '700' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  intelCard: { backgroundColor: '#f3f4f6', borderRadius: 32, padding: 24, marginBottom: 24 },
  intelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  intelTitle: { fontSize: 18, fontWeight: '700', color: '#191c1e' },
  intelRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  intelBox: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 20 },
  intelLabel: { fontSize: 9, fontWeight: '800', color: '#757682', letterSpacing: 1, marginBottom: 4 },
  intelVal: { fontSize: 13, fontWeight: '700', color: '#191c1e' },
  triggerCard: { backgroundColor: '#fff', padding: 16, borderRadius: 20 },
  triggerText: { fontSize: 13, fontStyle: 'italic', color: '#191c1e', lineHeight: 18 },
  timelineModule: { backgroundColor: '#fff', borderRadius: 32, padding: 24, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  timelineLineContainer: { marginTop: 16, gap: 16 },
  timelineRow: { flexDirection: 'row', gap: 16 },
  timelineLeft: { alignItems: 'center', width: 20 },
  vLine: { width: 2, flex: 1, backgroundColor: '#edeef0', marginVertical: 4 },
  timelineDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  timelineRight: { flex: 1 },
  logTitle: { fontSize: 11, fontWeight: '900', color: '#191c1e', letterSpacing: 0.5 },
  logDesc: { fontSize: 13, color: '#444651', marginTop: 2, lineHeight: 18 },
  logTime: { fontSize: 10, color: '#757682', marginTop: 4, fontWeight: '700' },
  emptyTimeline: { fontSize: 12, color: '#c5c5d3', fontStyle: 'italic', textAlign: 'center' },
});
