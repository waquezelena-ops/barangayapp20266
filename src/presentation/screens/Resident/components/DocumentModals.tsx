import React from 'react';
import { View, Text, Modal, TouchableOpacity, Animated, ScrollView, Image, StyleSheet } from 'react-native';
import { XCircle, FileText, Gavel, Calendar, Check, ShieldAlert, BadgeCheck, Scale, Activity } from 'lucide-react-native';

interface Props {
  showLuponModal: boolean;
  setShowLuponModal: (v: boolean) => void;
  selectedRequest: any;
  modalAnim: Animated.Value;
  statusPulseAnim: Animated.Value;
  animateModal: (v: boolean) => void;
  showNaturePicker: boolean;
  setShowNaturePicker: (v: boolean) => void;
  luponData: any;
  setLuponData: (d: any) => void;
  showHealthServicePicker: boolean;
  setShowHealthServicePicker: (v: boolean) => void;
  healthData: any;
  setHealthData: (d: any) => void;
  showDatePicker: boolean;
  setShowDatePicker: (v: boolean) => void;
  showTimePicker: boolean;
  setShowTimePicker: (v: boolean) => void;
  pickerTarget: 'lupon' | 'health';
  setLuponStep: (s: number) => void;
  showDocConfirmModal: boolean;
  setShowDocConfirmModal: (v: boolean) => void;
  docType: string;
  handleSubmit: () => void;
  showLuponConfirmModal: boolean;
  setShowLuponConfirmModal: (v: boolean) => void;
  handleLuponSubmit: () => void;
  showDetailsModal: boolean;
  setShowDetailsModal: (v: boolean) => void;
  handleCancelRequest: (id: string) => void;
  showHealthModal: boolean;
  setShowHealthModal: (v: boolean) => void;
}

export const DocumentModals: React.FC<Props> = ({
  showLuponModal, setShowLuponModal, selectedRequest, modalAnim, statusPulseAnim,
  animateModal, showNaturePicker, setShowNaturePicker, luponData, setLuponData,
  showHealthServicePicker, setShowHealthServicePicker, healthData, setHealthData,
  showDatePicker, setShowDatePicker, showTimePicker, setShowTimePicker, pickerTarget,
  setLuponStep, showDocConfirmModal, setShowDocConfirmModal, docType, handleSubmit,
  showLuponConfirmModal, setShowLuponConfirmModal, handleLuponSubmit, showDetailsModal,
  setShowDetailsModal, handleCancelRequest, showHealthModal, setShowHealthModal
}) => {
  const healthServices = [
    'Medical Consultation', 'Pediatric / Child Care', 'Maternal Health / Prenatal',
    'Immunization / Vaccination', 'Dental Consultation', 'TB-DOTS Program',
    'Family Planning', 'Laboratory Request', 'Wound Care / Dressing',
    'Nebulization Service', 'ECG / Heart Monitoring', 'BP & Glucose Screening'
  ];

  const times = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'];

  return (
    <>
      {/* Lupon Details Modal */}
      <Modal visible={showLuponModal} transparent animationType="fade">
         <View style={styles.modalOverlay}>
            <Animated.View style={[styles.modalContent, styles.detailsModal, { transform: [{ translateY: modalAnim.interpolate({ inputRange: [0, 1], outputRange: [600, 0] }) }] }]}>
               <View style={styles.premiumModalHandle} />
               <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Case Details</Text>
                <TouchableOpacity onPress={() => { animateModal(false); setTimeout(() => setShowLuponModal(false), 200); }}><XCircle size={24} color="#757682" /></TouchableOpacity>
             </View>
             {selectedRequest && (
               <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={styles.detailsStatusSection}>
                     <Animated.View style={[styles.statusBadge, selectedRequest.status === 'resolved' ? styles.statusSuccess : styles.statusPending, { transform: [{ scale: selectedRequest.status !== 'resolved' ? statusPulseAnim : 1 }] }]}>
                       <Text style={styles.statusText}>{selectedRequest.status?.toUpperCase()}</Text>
                     </Animated.View>
                     <Text style={styles.detailsDate}>{new Date(selectedRequest.created_at).toLocaleDateString()}</Text>
                  </View>
                  <View style={styles.premiumDetailBody}>
                    <Gavel size={32} color="#ba1a1a" style={{ marginBottom: 12 }} />
                    <Text style={styles.detailsMainType}>{selectedRequest.nature_of_complaint}</Text>
                  </View>
                  <View style={styles.detailsGridPremium}>
                     <View style={styles.detailsItemPremium}><Text style={styles.detailsLabel}>RESPONDENT</Text><Text style={styles.detailsValue}>{selectedRequest.respondent_name}</Text></View>
                     <View style={styles.detailsItemPremium}><Text style={styles.detailsLabel}>INCIDENT DATE</Text><Text style={styles.detailsValue}>{selectedRequest.incident_date || 'N/A'}</Text></View>
                     <View style={styles.detailsItemPremium}><Text style={styles.detailsLabel}>STATEMENT</Text><Text style={styles.detailsValue}>{selectedRequest.statement}</Text></View>
                  </View>
                </ScrollView>
             )}
          </Animated.View>
       </View>
      </Modal>

      {/* Nature Picker Modal */}
      <Modal visible={showNaturePicker} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowNaturePicker(false)}>
          <Animated.View style={[styles.pickerModal, { transform: [{ translateY: modalAnim.interpolate({ inputRange: [0, 1], outputRange: [600, 0] }) }] }]}>
            <Text style={styles.pickerTitle}>Select Complaint Nature</Text>
            {['Neighborhood Dispute', 'Noise Complaint', 'Property Damage', 'Physical Altercation', 'Threats', 'Other'].map(n => (
              <TouchableOpacity key={n} style={styles.pickerItem} onPress={() => { setLuponData({...luponData, nature: n}); setShowNaturePicker(false); }}>
                <Text style={[styles.pickerText, luponData.nature === n && styles.pickerTextActive]}>{n}</Text>
                {luponData.nature === n && <Check size={18} color="#00236f" />}
              </TouchableOpacity>
            ))}
          </Animated.View>
        </TouchableOpacity>
      </Modal>

      {/* Health Service Picker Modal */}
      <Modal visible={showHealthServicePicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.pickerModal, { height: '60%' }]}>
            <Text style={styles.pickerTitle}>Select Health Service</Text>
            <ScrollView>
              {healthServices.map(service => (
                <TouchableOpacity 
                  key={service} 
                  style={styles.pickerItem} 
                  onPress={() => {
                    setHealthData({ ...healthData, serviceType: service });
                    setShowHealthServicePicker(false);
                  }}
                >
                  <Text style={[styles.pickerText, healthData.serviceType === service && styles.pickerTextActive]}>{service}</Text>
                  {healthData.serviceType === service && <Check size={18} color="#00236f" />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Date Picker Modal */}
      <Modal visible={showDatePicker} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowDatePicker(false)}>
          <View style={styles.pickerModal}>
             <Text style={styles.pickerTitle}>Select Date</Text>
             <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
                {[...Array(7)].map((_, i) => {
                  const d = new Date(); d.setDate(d.getDate() + i + 1);
                  const dateStr = d.toISOString().split('T')[0];
                  const isSelected = pickerTarget === 'health' ? healthData.date === dateStr : luponData.incidentDate === dateStr;
                  return (
                    <TouchableOpacity key={i} style={[styles.dateChip, isSelected && styles.dateChipActive]} onPress={() => {
                        if (pickerTarget === 'health') setHealthData({...healthData, date: dateStr});
                        else setLuponData({...luponData, incidentDate: dateStr});
                        setShowDatePicker(false);
                    }}>
                       <Text style={[styles.dateDay, isSelected && styles.dateTextActive]}>{d.toLocaleDateString('en-US', { weekday: 'short' })}</Text>
                       <Text style={[styles.dateNum, isSelected && styles.dateTextActive]}>{d.getDate()}</Text>
                    </TouchableOpacity>
                  );
                })}
             </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Time Picker Modal */}
      <Modal visible={showTimePicker} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowTimePicker(false)}>
          <View style={styles.pickerModal}>
             <Text style={styles.pickerTitle}>Select Time</Text>
             <View style={styles.timeGrid}>
                {times.map(t => {
                  const isSelected = pickerTarget === 'health' ? healthData.time === t : luponData.incidentTime === t;
                  return (
                    <TouchableOpacity key={t} style={[styles.timeChip, isSelected && styles.timeChipActive]} onPress={() => {
                        if (pickerTarget === 'health') setHealthData({...healthData, time: t});
                        else setLuponData({...luponData, incidentTime: t});
                        setShowTimePicker(false);
                    }}>
                       <Text style={[styles.timeText, isSelected && styles.dateTextActive]}>{t}</Text>
                    </TouchableOpacity>
                  );
                })}
             </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Document Confirmation Modal */}
      <Modal visible={showDocConfirmModal} transparent animationType="fade">
         <View style={styles.modalOverlay}>
            <View style={styles.confirmModal}>
               <ShieldAlert size={48} color="#00236f" />
               <Text style={styles.confirmTitle}>Confirm Application</Text>
               <Text style={styles.confirmSub}>You are about to request for {docType}. Please ensure all details are correct before proceeding.</Text>
               <TouchableOpacity style={styles.confirmBtn} onPress={() => { setShowDocConfirmModal(false); handleSubmit(); }}>
                  <Text style={styles.confirmBtnText}>Yes, Submit Now</Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.confirmCancel} onPress={() => setShowDocConfirmModal(false)}>
                  <Text style={styles.confirmCancelText}>Review Again</Text>
               </TouchableOpacity>
            </View>
         </View>
      </Modal>

      {/* Lupon Confirmation Modal */}
      <Modal visible={showLuponConfirmModal} transparent animationType="fade">
         <View style={styles.modalOverlay}>
            <View style={styles.confirmModal}>
               <Scale size={48} color="#ba1a1a" />
               <Text style={styles.confirmTitle}>File Complaint?</Text>
               <Text style={styles.confirmSub}>Submitting false information is punishable by law. Do you wish to proceed with filing this case?</Text>
               <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: '#ba1a1a' }]} onPress={() => { setShowLuponConfirmModal(false); handleLuponSubmit(); }}>
                  <Text style={styles.confirmBtnText}>Submit Case</Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.confirmCancel} onPress={() => setShowLuponConfirmModal(false)}>
                  <Text style={styles.confirmCancelText}>Cancel</Text>
               </TouchableOpacity>
            </View>
         </View>
      </Modal>

      {/* Details Modal */}
      <Modal visible={showDetailsModal} transparent animationType="fade">
         <View style={styles.modalOverlay}>
            <Animated.View style={[styles.modalContent, styles.detailsModal, { transform: [{ translateY: modalAnim.interpolate({ inputRange: [0, 1], outputRange: [600, 0] }) }] }]}>
               <View style={styles.premiumModalHandle} />
               <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Request Details</Text>
                <TouchableOpacity onPress={() => { animateModal(false); setTimeout(() => setShowDetailsModal(false), 200); }}><XCircle size={24} color="#757682" /></TouchableOpacity>
             </View>
             {selectedRequest && (
               <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={styles.detailsStatusSection}>
                     <Animated.View style={[styles.statusBadge, (selectedRequest.status === 'claimed' || selectedRequest.status === 'ready') ? styles.statusSuccess : styles.statusPending, { transform: [{ scale: (selectedRequest.status !== 'claimed' && selectedRequest.status !== 'ready') ? statusPulseAnim : 1 }] }]}>
                       <Text style={styles.statusText}>{selectedRequest.status?.toUpperCase()}</Text>
                     </Animated.View>
                     <Text style={styles.detailsDate}>{new Date(selectedRequest.created_at).toLocaleDateString()}</Text>
                  </View>
                  <View style={styles.premiumDetailBody}>
                    <FileText size={32} color="#00236f" style={{ marginBottom: 12 }} />
                    <Text style={styles.detailsMainType}>{selectedRequest.type}</Text>
                    {selectedRequest.tracking_number && (
                      <View style={styles.trackingBox}><Text style={styles.trackingLabel}>TRACKING NO: </Text><Text style={styles.trackingValue}>{selectedRequest.tracking_number}</Text></View>
                    )}
                  </View>
                  <View style={styles.detailsGridPremium}>
                     <View style={styles.detailsItemPremium}><Text style={styles.detailsLabel}>PAYMENT STATUS</Text><Text style={[styles.detailsValue, { color: selectedRequest.payment_status === 'paid' ? '#007a5e' : '#d46b08' }]}>{selectedRequest.payment_status?.toUpperCase()}</Text></View>
                     <View style={styles.detailsItemPremium}><Text style={styles.detailsLabel}>AMOUNT DUE</Text><Text style={styles.detailsValue}>₱ {selectedRequest.amount?.toFixed(2)}</Text></View>
                  </View>
                  {selectedRequest.status === 'pending' && (
                    <TouchableOpacity style={styles.cancelRequestBtn} onPress={() => handleCancelRequest(selectedRequest.id)}>
                      <Text style={styles.cancelRequestText}>Cancel Application</Text>
                    </TouchableOpacity>
                  )}
               </ScrollView>
             )}
          </Animated.View>
       </View>
      </Modal>

      {/* Health Details Modal */}
      <Modal visible={showHealthModal} transparent animationType="fade">
         <View style={styles.modalOverlay}>
            <Animated.View style={[styles.modalContent, styles.detailsModal, { transform: [{ translateY: modalAnim.interpolate({ inputRange: [0, 1], outputRange: [600, 0] }) }] }]}>
               <View style={styles.premiumModalHandle} />
               <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Service Details</Text>
                <TouchableOpacity onPress={() => { animateModal(false); setTimeout(() => setShowHealthModal(false), 200); }}><XCircle size={24} color="#757682" /></TouchableOpacity>
             </View>
             {selectedRequest && (
               <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={styles.detailsStatusSection}>
                     <View style={[styles.statusBadge, selectedRequest.status === 'completed' || selectedRequest.status === 'approved' ? styles.statusSuccess : styles.statusPending]}>
                       <Text style={styles.statusText}>{selectedRequest.status?.toUpperCase()}</Text>
                     </View>
                     <Text style={styles.detailsDate}>{new Date(selectedRequest.created_at).toLocaleDateString()}</Text>
                  </View>
                  <View style={styles.premiumDetailBody}>
                    <Activity size={32} color="#00236f" style={{ marginBottom: 12 }} />
                    <Text style={styles.detailsMainType}>{selectedRequest.name}</Text>
                  </View>
                  <View style={styles.detailsGridPremium}>
                     <View style={styles.detailsItemPremium}><Text style={styles.detailsLabel}>TYPE</Text><Text style={styles.detailsValue}>{selectedRequest.type}</Text></View>
                     {selectedRequest.date && <View style={styles.detailsItemPremium}><Text style={styles.detailsLabel}>SCHEDULED</Text><Text style={styles.detailsValue}>{selectedRequest.date} @ {selectedRequest.time}</Text></View>}
                     <View style={styles.detailsItemPremium}><Text style={styles.detailsLabel}>NOTES</Text><Text style={styles.detailsValue}>{selectedRequest.notes || 'No extra notes.'}</Text></View>
                  </View>
                </ScrollView>
             )}
          </Animated.View>
       </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, minHeight: 400 },
  premiumModalHandle: { width: 40, height: 4, backgroundColor: '#e2e8f0', borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  detailsModal: { minHeight: 500 },
  detailsStatusSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  statusSuccess: { backgroundColor: '#e6fcf5' },
  statusPending: { backgroundColor: '#fff7e6' },
  statusText: { fontSize: 11, fontWeight: '900' },
  detailsDate: { fontSize: 13, color: '#64748b', fontWeight: '700' },
  premiumDetailBody: { alignItems: 'center', marginVertical: 20, padding: 20, backgroundColor: '#f8fafc', borderRadius: 24 },
  detailsMainType: { fontSize: 20, fontWeight: '900', color: '#0f172a', textAlign: 'center' },
  trackingBox: { flexDirection: 'row', marginTop: 12, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#eff6ff', borderRadius: 8 },
  trackingLabel: { fontSize: 10, fontWeight: '800', color: '#1e40af' },
  trackingValue: { fontSize: 10, fontWeight: '900', color: '#1e40af' },
  detailsGridPremium: { gap: 16, marginTop: 12 },
  detailsItemPremium: { paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  detailsLabel: { fontSize: 10, fontWeight: '900', color: '#94a3b8', letterSpacing: 1, marginBottom: 4 },
  detailsValue: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  cancelRequestBtn: { marginTop: 32, paddingVertical: 18, borderRadius: 18, backgroundColor: '#fff1f0', alignItems: 'center', borderWidth: 1, borderColor: '#ffa39e' },
  cancelRequestText: { color: '#cf1322', fontSize: 14, fontWeight: '800' },
  pickerModal: { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, maxHeight: '80%' },
  pickerTitle: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 20, textAlign: 'center' },
  pickerItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  pickerText: { fontSize: 15, fontWeight: '700', color: '#475569' },
  pickerTextActive: { color: '#00236f', fontWeight: '900' },
  dateChip: { width: 60, height: 80, borderRadius: 15, backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  dateChipActive: { backgroundColor: '#00236f', borderColor: '#00236f' },
  dateDay: { fontSize: 10, fontWeight: '800', color: '#64748b', marginBottom: 4 },
  dateNum: { fontSize: 18, fontWeight: '900', color: '#1e293b' },
  dateTextActive: { color: '#fff' },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  timeChip: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', width: '30%', alignItems: 'center' },
  timeChipActive: { backgroundColor: '#00236f', borderColor: '#00236f' },
  timeText: { fontSize: 12, fontWeight: '800', color: '#1e293b' },
  confirmModal: { backgroundColor: '#fff', borderRadius: 32, padding: 32, alignItems: 'center', width: '90%', alignSelf: 'center' },
  confirmTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a', marginTop: 20 },
  confirmSub: { fontSize: 14, color: '#64748b', textAlign: 'center', marginTop: 12, lineHeight: 22 },
  confirmBtn: { width: '100%', backgroundColor: '#00236f', paddingVertical: 18, borderRadius: 18, alignItems: 'center', marginTop: 32 },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  confirmCancel: { paddingVertical: 16, marginTop: 8 },
  confirmCancelText: { color: '#64748b', fontSize: 14, fontWeight: '800' },
});
