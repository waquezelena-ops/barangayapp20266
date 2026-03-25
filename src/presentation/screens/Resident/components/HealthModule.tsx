import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Image, StyleSheet, Alert } from 'react-native';
import { 
  Plus, Calendar, Clock, ChevronDown, Activity, Pill, ImageIcon, FileText, ChevronRight
} from 'lucide-react-native';

interface Props {
  healthTab: 'services' | 'inventory' | 'history' | 'records';
  healthData: any;
  setHealthData: (d: any) => void;
  setShowHealthServicePicker: (v: boolean) => void;
  setPickerTarget: (t: 'lupon' | 'health') => void;
  setShowDatePicker: (v: boolean) => void;
  setShowTimePicker: (v: boolean) => void;
  bookAppointment: () => void;
  submitting: boolean;
  inventory: any[];
  prescriptionImage: string | null;
  setHealthTab: (t: any) => void;
  requestMedicine: (item: any) => void;
  recordData: any;
  setRecordData: (d: any) => void;
  pickPrescription: () => void;
  uploadHealthRecord: () => void;
  healthRecords: any[];
  loadingHistory: boolean;
  healthHistory: any[];
  setSelectedRequest: (r: any) => void;
  setShowHealthModal: (v: boolean) => void;
  animateModal: (v: boolean) => void;
}

export const HealthModule: React.FC<Props> = ({
  healthTab, healthData, setHealthData, setShowHealthServicePicker, setPickerTarget, 
  setShowDatePicker, setShowTimePicker, bookAppointment, submitting, inventory, 
  prescriptionImage, setHealthTab, requestMedicine, recordData, setRecordData, 
  pickPrescription, uploadHealthRecord, healthRecords, loadingHistory, healthHistory,
  setSelectedRequest, setShowHealthModal, animateModal
}) => {
  if (healthTab === 'services') {
    return (
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.bentoHeader}>
           <Text style={styles.bentoTitle}>Health Services</Text>
           <Text style={styles.bentoSubtitle}>Schedule a check-up or appointment.</Text>
        </View>
        <View style={styles.formCard}>
           <Text style={styles.formSectionTitle}>BOOK APPOINTMENT</Text>
           <Text style={styles.inputLabel}>SERVICE TYPE <Text style={styles.requiredStar}>*</Text></Text>
           <TouchableOpacity style={styles.simpleSelect} onPress={() => setShowHealthServicePicker(true)}>
              <Text style={styles.selectText}>{healthData.serviceType}</Text>
              <ChevronDown size={18} color="#757682" />
           </TouchableOpacity>
           <View style={styles.inputGroup}>
              <View style={{ flex: 1, marginRight: 8 }}>
                 <Text style={styles.inputLabel}>DATE <Text style={styles.requiredStar}>*</Text></Text>
                 <TouchableOpacity style={styles.simpleSelect} onPress={() => { setPickerTarget('health'); setShowDatePicker(true); }}>
                    <Text style={styles.selectText}>{healthData.date || 'Select Date'}</Text>
                    <Calendar size={18} color="#757682" />
                 </TouchableOpacity>
              </View>
              <View style={{ flex: 1 }}>
                 <Text style={styles.inputLabel}>TIME <Text style={styles.requiredStar}>*</Text></Text>
                 <TouchableOpacity style={styles.simpleSelect} onPress={() => { setPickerTarget('health'); setShowTimePicker(true); }}>
                    <Text style={styles.selectText}>{healthData.time || 'Select Time'}</Text>
                    <Clock size={18} color="#757682" />
                 </TouchableOpacity>
              </View>
           </View>
           <Text style={styles.inputLabel}>REASON</Text>
           <TextInput style={[styles.input, { height: 100, marginBottom: 20 }]} placeholder="Notes..." multiline value={healthData.notes} onChangeText={(t) => setHealthData({...healthData, notes: t})} />
           <TouchableOpacity style={styles.submitBtn} onPress={bookAppointment} disabled={submitting}>
              {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Confirm Appointment</Text>}
           </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (healthTab === 'inventory') {
    return (
      <View style={styles.content}>
        <View style={styles.bentoHeader}>
           <Text style={styles.bentoTitle}>Medicine Inventory</Text>
           <Text style={styles.bentoSubtitle}>Browse and request available medicines.</Text>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
           <View style={styles.inventoryGrid}>
              {inventory.map(item => (
                <View key={item.id} style={styles.inventoryCard}>
                  <View style={styles.inventoryTop}>
                     <View style={[styles.stockBadge, item.quantity > 0 ? styles.stockOk : styles.stockLow]}>
                        <Text style={[styles.stockText, item.quantity > 0 ? styles.textSuccess : styles.textError]}>{item.quantity > 0 ? 'IN STOCK' : 'OUT'}</Text>
                     </View>
                  </View>
                  <Text style={styles.itemName} numberOfLines={2}>{item.item_name}</Text>
                  <View style={styles.itemMeta}>
                     <View style={styles.itemQuantityBox}><Text style={styles.itemQuantity}>{item.quantity}</Text></View>
                     <TouchableOpacity style={[styles.requestBtn, item.quantity === 0 && styles.disabledBtn]} onPress={() => {
                        if (!prescriptionImage && item.category === 'Medicines') {
                           Alert.alert("Prescription Required", "Please upload your prescription in the Records tab first.", [{ text: "Go to Records", onPress: () => setHealthTab('records') }, { text: "Cancel" }]);
                        } else {
                           requestMedicine(item);
                        }
                     }} disabled={item.quantity === 0 || submitting}>
                       <Text style={styles.requestBtnText}>Request</Text>
                     </TouchableOpacity>
                  </View>
                </View>
              ))}
           </View>
        </ScrollView>
      </View>
    );
  }

  if (healthTab === 'records') {
    return (
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.bentoHeader}>
           <Text style={styles.bentoTitle}>Medical Records</Text>
           <Text style={styles.bentoSubtitle}>Upload and manage your health documents.</Text>
        </View>
        <View style={styles.formCard}>
           <Text style={styles.formSectionTitle}>UPLOAD NEW RECORD</Text>
           <TextInput style={styles.input} placeholder="Document Name (e.g., Blood Test Result)" value={recordData.name} onChangeText={(t) => setRecordData({...recordData, name: t})} />
           <View style={styles.typeSelectorRecords}>
              {['Lab Result', 'Prescription', 'Medical Cert'].map(type => (
                 <TouchableOpacity key={type} style={[styles.typeOptionRecords, recordData.type === type && styles.typeOptionRecordsActive]} onPress={() => setRecordData({...recordData, type: type})}>
                    <Text style={[styles.typeOptionTextRecords, recordData.type === type && styles.typeOptionTextRecordsActive]}>{type}</Text>
                 </TouchableOpacity>
              ))}
           </View>
           <TouchableOpacity style={styles.recordUploadBox} onPress={pickPrescription}>
              {prescriptionImage ? (
                 <Image source={{ uri: prescriptionImage }} style={styles.recordPreviewImg} />
              ) : (
                 <>
                    <ImageIcon size={32} color="#757682" />
                    <Text style={styles.recordUploadText}>Tap to Upload Photo</Text>
                 </>
              )}
           </TouchableOpacity>
           <TouchableOpacity style={[styles.submitBtn, (!prescriptionImage || !recordData.name || submitting) && styles.disabledBtn]} onPress={uploadHealthRecord} disabled={!prescriptionImage || !recordData.name || submitting}>
              {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Save Record</Text>}
           </TouchableOpacity>
        </View>
        
        <Text style={styles.sectionLabel}>YOUR SAVED RECORDS</Text>
        <View style={styles.recordsList}>
           {healthRecords.length === 0 ? <Text style={styles.emptyRecordsText}>No records uploaded yet.</Text> : healthRecords.map(record => (
             <View key={record.id} style={styles.recordCard}>
               <View style={styles.recordIconBox}><FileText size={20} color="#00236f" /></View>
               <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.recordName}>{record.document_name}</Text>
                  <Text style={styles.recordType}>{record.document_type} • {new Date(record.created_at).toLocaleDateString()}</Text>
               </View>
               <TouchableOpacity style={styles.viewRecordBtn} onPress={() => {}}>
                  <ChevronRight size={18} color="#c5c5d3" />
               </TouchableOpacity>
             </View>
           ))}
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.content}>
      {loadingHistory ? (
        <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#001d4a" /></View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          {healthHistory.map(item => (
            <TouchableOpacity key={item.id} style={styles.historyCard} onPress={() => { setSelectedRequest(item); setShowHealthModal(true); animateModal(true); }}>
              <View style={styles.historyCardHeader}>
                 <View style={[styles.historyIconBox, { backgroundColor: item.type === 'Appointment' ? '#eef2ff' : '#f0fdf4' }]}>
                    {item.type === 'Appointment' ? <Calendar size={18} color="#4338ca" /> : <Pill size={18} color="#15803d" />}
                 </View>
                 <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.historyType}>{item.name}</Text>
                    <Text style={styles.historyDate}>{new Date(item.created_at).toLocaleDateString()}</Text>
                 </View>
                 <View style={[styles.statusBadge, item.status === 'completed' || item.status === 'approved' ? styles.statusSuccess : styles.statusPending]}>
                    <Text style={[styles.statusText, item.status === 'completed' || item.status === 'approved' ? styles.textSuccess : styles.textPending]}>{item.status?.toUpperCase()}</Text>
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
  bentoHeader: { marginVertical: 20 },
  bentoTitle: { fontSize: 22, fontWeight: '900', color: '#001d4a' },
  bentoSubtitle: { fontSize: 13, color: '#757682', fontWeight: '500', marginTop: 4 },
  formCard: { backgroundColor: '#fff', padding: 20, borderRadius: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  formSectionTitle: { fontSize: 10, fontWeight: '900', color: '#94a3b8', letterSpacing: 1.5, marginBottom: 16 },
  inputLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 8, marginTop: 16 },
  requiredStar: { color: '#ba1a1a' },
  simpleSelect: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, marginTop: 4 },
  selectText: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  inputGroup: { flexDirection: 'row', gap: 12 },
  input: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: '#1e293b' },
  submitBtn: { backgroundColor: '#00236f', paddingVertical: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  submitBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  inventoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  inventoryCard: { width: '48%', backgroundColor: '#fff', padding: 12, borderRadius: 18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  inventoryTop: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 8 },
  stockBadge: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  stockOk: { backgroundColor: '#e6fcf5' },
  stockLow: { backgroundColor: '#fff1f0' },
  stockText: { fontSize: 8, fontWeight: '900' },
  textSuccess: { color: '#007a5e' },
  textError: { color: '#cf1322' },
  itemName: { fontSize: 13, fontWeight: '800', color: '#1e293b', height: 40 },
  itemMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  itemQuantityBox: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  itemQuantity: { fontSize: 12, fontWeight: '800', color: '#1e293b' },
  requestBtn: { paddingVertical: 6, paddingHorizontal: 12, backgroundColor: '#00236f', borderRadius: 8 },
  requestBtnText: { fontSize: 10, fontWeight: '800', color: '#fff' },
  disabledBtn: { opacity: 0.5 },
  typeSelectorRecords: { flexDirection: 'row', gap: 8, marginBottom: 16, marginTop: 8 },
  typeOptionRecords: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: '#f1f5f9' },
  typeOptionRecordsActive: { backgroundColor: '#00236f' },
  typeOptionTextRecords: { fontSize: 11, fontWeight: '700', color: '#64748b' },
  typeOptionTextRecordsActive: { color: '#fff' },
  recordUploadBox: { height: 160, backgroundColor: '#f8fafc', borderRadius: 16, borderStyle: 'dashed', borderWidth: 2, borderColor: '#cbd5e1', justifyContent: 'center', alignItems: 'center', gap: 6, marginBottom: 20, overflow: 'hidden' },
  recordPreviewImg: { width: '100%', height: '100%' },
  recordUploadText: { fontSize: 12, fontWeight: '800', color: '#64748b' },
  sectionLabel: { fontSize: 11, fontWeight: '900', color: '#757682', letterSpacing: 1.5, marginBottom: 16, marginTop: 12 },
  recordsList: { gap: 12 },
  emptyRecordsText: { textAlign: 'center', color: '#94a3b8', fontSize: 13, marginTop: 20 },
  recordCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 14, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  recordIconBox: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  recordName: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  recordType: { fontSize: 11, color: '#64748b', fontWeight: '500', marginTop: 2 },
  viewRecordBtn: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', opacity: 0.5 },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: '#64748b', marginTop: 12 },
  historyCard: { backgroundColor: '#fff', borderRadius: 20, marginBottom: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 6, elevation: 1 },
  historyCardHeader: { flexDirection: 'row', alignItems: 'center' },
  historyIconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  historyType: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  historyDate: { fontSize: 11, color: '#64748b', fontWeight: '600', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  statusSuccess: { backgroundColor: '#e6fcf5' },
  statusPending: { backgroundColor: '#fff7e6' },
  statusText: { fontSize: 10, fontWeight: '900' },
  textSuccess: { color: '#007a5e' },
  textPending: { color: '#d46b08' },
});
