import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { 
  ChevronLeft, Calendar, Clock, User, History, Download 
} from 'lucide-react-native';
import { BlurView } from 'expo-blur';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'scheduled': return '#00236f';
    case 'resolved': return '#006c49';
    case 'dismissed': return '#757682';
    default: return '#1e3a8a';
  }
};

// ── Case Header Component ──────────────────────────────────────────────

export const CaseHeader: React.FC<{ 
  onBack: () => void; 
  onExport: () => void; 
}> = ({ onBack, onExport }) => (
  <View style={styles.header}>
    <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
    <TouchableOpacity onPress={onBack} style={styles.backBtn}>
      <ChevronLeft size={24} color="#00236f" />
    </TouchableOpacity>
    <Text style={styles.headerTitle}>Case Details</Text>
    <TouchableOpacity onPress={onExport} style={styles.exportBtn}>
      <Download size={20} color="#00236f" />
    </TouchableOpacity>
  </View>
);

// ── Case Status Card Component ──────────────────────────────────────────

export const CaseStatusCard: React.FC<{ 
  caseData: any; 
}> = ({ caseData }) => (
  <View style={styles.statusCard}>
     <View style={styles.statusRow}>
        <Text style={styles.caseId}>CASE #{caseData.id.toUpperCase()}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(caseData.status) + '22' }]}>
           <Text style={[styles.statusText, { color: getStatusColor(caseData.status) }]}>{caseData.status.toUpperCase()}</Text>
        </View>
     </View>
     <Text style={styles.subjectText}>{caseData.subject}</Text>
     <Text style={styles.descText}>{caseData.description}</Text>
  </View>
);

// ── Case Schedule Grid Component ────────────────────────────────────────

export const CaseScheduleGrid: React.FC<{ 
  caseData: any; 
}> = ({ caseData }) => (
  <View style={styles.bentoGrid}>
     <View style={styles.bentoItem}>
        <Calendar size={18} color="#00236f" />
        <View>
           <Text style={styles.bentoLabel}>HEARING DATE</Text>
           <Text style={styles.bentoVal}>{caseData.hearingDate || 'TBD'}</Text>
        </View>
     </View>
     <View style={styles.bentoItem}>
        <Clock size={18} color="#00236f" />
        <View>
           <Text style={styles.bentoLabel}>HEARING TIME</Text>
           <Text style={styles.bentoVal}>{caseData.hearingTime || 'TBD'}</Text>
        </View>
     </View>
  </View>
);

// ── Case Parties Involved Component ─────────────────────────────────────

export const CasePartiesInvolved: React.FC<{ 
  caseData: any; 
}> = ({ caseData }) => (
  <View style={styles.infoSection}>
     <Text style={styles.sectionTitle}>Parties Involved</Text>
     <View style={styles.partyCard}>
        <View style={styles.partyRow}>
           <User size={18} color="#444651" />
           <View style={styles.partyMeta}>
              <Text style={styles.partyLabel}>COMPLAINANT</Text>
              <Text style={styles.partyName}>{caseData.complainantName}</Text>
           </View>
        </View>
        <View style={styles.partyDivider} />
        <View style={styles.partyRow}>
           <User size={18} color="#ba1a1a" />
           <View style={styles.partyMeta}>
              <Text style={styles.partyLabel}>RESPONDENT</Text>
              <Text style={styles.partyName}>{caseData.respondentName}</Text>
           </View>
        </View>
     </View>
  </View>
);

// ── Case Audit Trail Component ──────────────────────────────────────────

export const CaseAuditTrail: React.FC<{ 
  caseData: any; 
}> = ({ caseData }) => (
  <View style={styles.historySection}>
     <View style={styles.historyHeader}>
        <History size={18} color="#191c1e" />
        <Text style={styles.sectionTitle}>Case Audit Trail</Text>
     </View>
     
     <View style={styles.timeline}>
        {caseData.history.map((item: any, idx: number) => (
          <View key={idx} style={styles.timelineItem}>
             <View style={styles.timelineLeft}>
                <View style={[styles.timelineDot, idx === 0 && styles.activeDot]} />
                {idx !== caseData.history.length - 1 && <View style={styles.timelineLine} />}
             </View>
             <View style={styles.timelineRight}>
                <View style={styles.timelineHeaderRow}>
                   <Text style={styles.timelineAction}>{item.action}</Text>
                   <Text style={styles.timelineDate}>{item.date}</Text>
                </View>
                <Text style={styles.timelineNote}>{item.note}</Text>
             </View>
          </View>
        ))}
     </View>
  </View>
);

const styles = StyleSheet.create({
  header: { 
    height: 64, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16, 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(0,0,0,0.05)' 
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#191c1e' },
  exportBtn: { padding: 8 },
  statusCard: { backgroundColor: '#fff', borderRadius: 24, padding: 24, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  caseId: { fontSize: 10, fontWeight: '800', color: '#757682', letterSpacing: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '900' },
  subjectText: { fontSize: 22, fontWeight: '800', color: '#191c1e', marginBottom: 8 },
  descText: { fontSize: 14, color: '#444651', lineHeight: 20 },
  bentoGrid: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  bentoItem: { flex: 1, backgroundColor: '#fff', borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  bentoLabel: { fontSize: 8, fontWeight: '800', color: '#757682', letterSpacing: 0.5 },
  bentoVal: { fontSize: 13, fontWeight: '700', color: '#191c1e', marginTop: 2 },
  infoSection: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#191c1e' },
  partyCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginTop: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  partyRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 4 },
  partyDivider: { height: 1, backgroundColor: '#f3f4f6', marginVertical: 12 },
  partyMeta: { flex: 1 },
  partyLabel: { fontSize: 8, fontWeight: '800', color: '#757682', letterSpacing: 0.5 },
  partyName: { fontSize: 15, fontWeight: '700', color: '#191c1e', marginTop: 2 },
  historySection: { marginBottom: 24 },
  historyHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  timeline: { marginLeft: 10, marginTop: 8 },
  timelineItem: { flexDirection: 'row', minHeight: 60 },
  timelineLeft: { alignItems: 'center', width: 20 },
  timelineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#c5c5d3', zIndex: 1 },
  activeDot: { backgroundColor: '#00236f', transform: [{ scale: 1.2 }] },
  timelineLine: { width: 2, flex: 1, backgroundColor: '#edeef0', marginVertical: -4 },
  timelineRight: { flex: 1, marginLeft: 16, paddingBottom: 24 },
  timelineHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  timelineAction: { fontSize: 14, fontWeight: '700', color: '#191c1e' },
  timelineDate: { fontSize: 11, color: '#757682' },
  timelineNote: { fontSize: 13, color: '#444651' },
});
