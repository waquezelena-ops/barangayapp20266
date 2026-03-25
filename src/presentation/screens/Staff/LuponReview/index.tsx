import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView 
} from 'react-native';
import { 
  MessageSquare, Calendar, CheckCircle, XCircle, ChevronLeft 
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Animatable from 'react-native-animatable';
import { CaseDetailsCard, ActionModals } from '../components/LuponReviewModules';
import { useLuponReview } from '../hooks/useLuponReview';

export default function LuponReview({ complaint, onBack }: { complaint: any, onBack: () => void }) {
  const {
    submitting, showScheduleModal, setShowScheduleModal,
    mediationDate, setMediationDate, mediationTime, setMediationTime,
    showResolveModal, setShowResolveModal, resolutionNotes, setResolutionNotes,
    complainant, respondent,
    handleUpdateStatus, handleSchedule, handleResolve
  } = useLuponReview(complaint, onBack);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={28} color="#001d4a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Case Review</Text>
        <View style={[styles.statusBadge, { 
          backgroundColor: complaint.status === 'resolved' ? '#e6fcf5' : (complaint.status === 'scheduled' ? '#eef2ff' : (complaint.status === 'in_review' ? '#fff7ed' : '#f1f5f9')) 
        }]}>
           <Text style={[styles.statusText, { 
             color: complaint.status === 'resolved' ? '#00714d' : (complaint.status === 'scheduled' ? '#4338ca' : (complaint.status === 'in_review' ? '#c2410c' : '#475569')) 
           }]}>
             {complaint.status === 'in_review' ? 'IN REVIEW' : (complaint.status?.toUpperCase().replace('_', ' ') || 'NEW')}
           </Text>
        </View>
      </View>

      <Animatable.View animation="fadeIn" duration={800} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <CaseDetailsCard complaint={complaint} complainant={complainant} respondent={respondent} />

          {complaint.status !== 'resolved' && (
            <View style={styles.actions}>
              {complaint.status === 'filed' && (
                <TouchableOpacity 
                  style={[styles.scheduleBtn, { backgroundColor: '#c2410c', marginBottom: 12 }]} 
                  onPress={() => handleUpdateStatus('in_review')}
                  disabled={submitting}
                >
                   <MessageSquare size={20} color="#fff" />
                   <Text style={styles.scheduleText}>Acknowledge / Move to Review</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity 
                style={styles.scheduleBtn} 
                onPress={() => setShowScheduleModal(true)}
                disabled={submitting}
              >
                 <Calendar size={20} color="#fff" />
                 <Text style={styles.scheduleText}>Schedule Mediation</Text>
              </TouchableOpacity>

              <View style={styles.secondaryActions}>
                 <TouchableOpacity 
                   style={styles.resolveBtn} 
                   onPress={() => setShowResolveModal(true)}
                   disabled={submitting}
                 >
                    <CheckCircle size={20} color="#00714d" />
                    <Text style={styles.resolveText}>Mark Resolved</Text>
                 </TouchableOpacity>

                 <TouchableOpacity 
                   style={styles.dismissBtn} 
                   onPress={() => handleUpdateStatus('rejected')}
                   disabled={submitting}
                 >
                    <XCircle size={20} color="#ba1a1a" />
                    <Text style={styles.dismissText}>Reject Case</Text>
                 </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
      </Animatable.View>

      <ActionModals 
        showSchedule={showScheduleModal} onCloseSchedule={() => setShowScheduleModal(false)}
        mediationDate={mediationDate} setMediationDate={setMediationDate}
        mediationTime={mediationTime} setMediationTime={setMediationTime}
        onConfirmSchedule={handleSchedule}
        showResolve={showResolveModal} onCloseResolve={() => setShowResolveModal(false)}
        resolutionNotes={resolutionNotes} setResolutionNotes={setResolutionNotes}
        onConfirmResolve={handleResolve}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fcfdfe' },
  header: { 
    height: 64, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(0,0,0,0.05)' 
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#001d4a' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  statusText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  scroll: { padding: 24, paddingBottom: 60 },
  actions: { marginTop: 32, gap: 12 },
  scheduleBtn: { backgroundColor: '#001d4a', height: 60, borderRadius: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, elevation: 4 },
  scheduleText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  secondaryActions: { flexDirection: 'row', gap: 12 },
  resolveBtn: { flex: 1, height: 56, borderRadius: 28, backgroundColor: '#fff', borderWidth: 2, borderColor: '#e6fcf5', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  resolveText: { color: '#00714d', fontSize: 13, fontWeight: '800' },
  dismissBtn: { flex: 1, height: 56, borderRadius: 28, backgroundColor: '#fff', borderWidth: 2, borderColor: '#fff1f0', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  dismissText: { color: '#ba1a1a', fontSize: 13, fontWeight: '800' },
});
