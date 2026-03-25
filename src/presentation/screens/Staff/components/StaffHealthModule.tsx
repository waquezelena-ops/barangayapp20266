import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Animatable from 'react-native-animatable';
import { Calendar, Package, FileText } from 'lucide-react-native';
import { HealthSubTab } from '@presentation/screens/Staff/hooks/useStaffManagementData';

interface StaffHealthModuleProps {
  healthSubTab: HealthSubTab;
  setHealthSubTab: (tab: HealthSubTab) => void;
  appointments: any[];
  medicineRequests: any[];
  healthRecords: any[];
  handleUpdateAppointment: (id: string, status: string) => void;
  handleUpdateMedicineRequest: (id: string, status: string) => void;
  setSelectedFileUrl: (url: string) => void;
}

export const StaffHealthModule: React.FC<StaffHealthModuleProps> = ({
  healthSubTab,
  setHealthSubTab,
  appointments,
  medicineRequests,
  healthRecords,
  handleUpdateAppointment,
  handleUpdateMedicineRequest,
  setSelectedFileUrl
}) => {
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.subTabNav}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <TouchableOpacity 
          style={[styles.subTabItem, healthSubTab === 'appointments' && styles.subTabActive]}
          onPress={() => setHealthSubTab('appointments')}
        >
          <Text style={[styles.subTabText, healthSubTab === 'appointments' && styles.subTabTextActive]}>Appointments</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.subTabItem, healthSubTab === 'medicines' && styles.subTabActive]}
          onPress={() => setHealthSubTab('medicines')}
        >
          <Text style={[styles.subTabText, healthSubTab === 'medicines' && styles.subTabTextActive]}>Med Requests</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.subTabItem, healthSubTab === 'records' && styles.subTabActive]}
          onPress={() => setHealthSubTab('records')}
        >
          <Text style={[styles.subTabText, healthSubTab === 'records' && styles.subTabTextActive]}>Medical Records</Text>
        </TouchableOpacity>
      </View>

      {healthSubTab === 'appointments' ? (
        <FlatList
          data={appointments}
          keyExtractor={item => item.id}
          renderItem={({ item, index }: any) => (
            <Animatable.View animation="fadeInUp" duration={800} delay={index * 50} style={styles.taskCard}>
              <View style={styles.cardInfo}>
                <View style={[styles.iconBgBlue, { backgroundColor: '#eef2ff' }]}>
                  <Calendar size={20} color="#4338ca" />
                </View>
                <View style={styles.meta}>
                  <Text style={styles.taskName}>{item.profiles?.fullname || item.residentid || 'Resident'}</Text>
                  <Text style={styles.taskSub}>{item.date} • {item.time} • {item.status.toUpperCase()}</Text>
                  <Text style={styles.taskSub}>Service: {item.service_type || 'General Check-up'}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                 {item.status === 'upcoming' && (
                   <TouchableOpacity 
                     style={[styles.verifyActionBtn, { backgroundColor: '#006c49' }]}
                     onPress={() => handleUpdateAppointment(item.id, 'completed')}
                   >
                     <Text style={styles.verifyActionText}>DONE</Text>
                   </TouchableOpacity>
                 )}
                 <TouchableOpacity style={styles.verifyActionBtn} onPress={() => handleUpdateAppointment(item.id, 'cancelled')}>
                   <Text style={styles.verifyActionText}>X</Text>
                 </TouchableOpacity>
              </View>
            </Animatable.View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No upcoming appointments.</Text>}
          contentContainerStyle={styles.listContent}
        />
      ) : healthSubTab === 'medicines' ? (
        <FlatList
          data={medicineRequests}
          keyExtractor={item => item.id}
          renderItem={({ item, index }: any) => (
            <Animatable.View animation="fadeInUp" duration={800} delay={index * 50} style={styles.taskCard}>
              <View style={styles.cardInfo}>
                <View style={[styles.iconBgBlue, { backgroundColor: '#fff7ed' }]}>
                  <Package size={20}  color="#c2410c" />
                </View>
                <View style={styles.meta}>
                  <Text style={styles.taskName}>{item.health_inventory?.item_name || 'Medicine'}</Text>
                  <Text style={styles.taskSub}>Qty: {item.quantity} • {item.status.toUpperCase()}</Text>
                  <Text style={styles.taskSub}>Resident: {item.profiles?.fullname || item.residentid}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                 {item.prescription_url && (
                   <TouchableOpacity 
                     style={[styles.verifyActionBtn, { backgroundColor: '#7c3aed' }]}
                     onPress={() => setSelectedFileUrl(item.prescription_url)}
                   >
                     <FileText size={14} color="#fff" />
                   </TouchableOpacity>
                 )}
                 {item.status === 'pending' && (
                   <TouchableOpacity 
                     style={[styles.verifyActionBtn, { backgroundColor: '#006c49' }]}
                     onPress={() => handleUpdateMedicineRequest(item.id, 'ready')}
                   >
                     <Text style={styles.verifyActionText}>READY</Text>
                   </TouchableOpacity>
                 )}
                 {item.status === 'ready' && (
                   <TouchableOpacity 
                     style={[styles.verifyActionBtn, { backgroundColor: '#1e3a8a' }]}
                     onPress={() => handleUpdateMedicineRequest(item.id, 'released')}
                   >
                     <Text style={styles.verifyActionText}>RELEASE</Text>
                   </TouchableOpacity>
                 )}
              </View>
            </Animatable.View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No pending medicine requests.</Text>}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <FlatList
          data={healthRecords}
          keyExtractor={item => item.id}
          renderItem={({ item, index }: any) => (
            <Animatable.View animation="fadeInUp" duration={800} delay={index * 50} style={styles.taskCard}>
              <View style={styles.cardInfo}>
                <View style={[styles.iconBgBlue, { backgroundColor: '#f0fdf4' }]}>
                  <FileText size={20} color="#166534" />
                </View>
                <View style={styles.meta}>
                  <Text style={styles.taskName}>{item.document_name}</Text>
                  <Text style={styles.taskSub}>{item.document_type} • {new Date(item.created_at).toLocaleDateString()}</Text>
                  <Text style={styles.taskSub}>Patient: {item.profiles?.fullname || 'Resident'}</Text>
                </View>
              </View>
              <TouchableOpacity 
                style={[styles.verifyActionBtn, { backgroundColor: '#1e3a8a' }]}
                onPress={() => setSelectedFileUrl(item.file_url)}
              >
                <Text style={styles.verifyActionText}>VIEW</Text>
              </TouchableOpacity>
            </Animatable.View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No medical records found.</Text>}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  subTabNav: { 
    flexDirection: 'row', 
    paddingHorizontal: 20, 
    paddingBottom: 16, 
    gap: 12, 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    paddingTop: 16,
    height: 70,
    alignItems: 'center'
  },
  subTabItem: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 100, backgroundColor: 'rgba(0,0,0,0.05)' },
  subTabActive: { backgroundColor: '#1e3a8a' },
  subTabText: { fontSize: 11, fontWeight: '700', color: '#757682' },
  subTabTextActive: { color: '#fff' },
  listContent: { padding: 20 },
  taskCard: { backgroundColor: '#fff', padding: 16, borderRadius: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.03, shadowRadius: 15, elevation: 1 },
  cardInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconBgBlue: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f0f7ff', justifyContent: 'center', alignItems: 'center' },
  meta: { marginLeft: 16 },
  taskName: { fontSize: 15, fontWeight: '700', color: '#191c1e' },
  taskSub: { fontSize: 11, color: '#757682', marginTop: 2 },
  verifyActionBtn: { backgroundColor: '#1e3a8a', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  verifyActionText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  emptyText: { color: '#757682', fontSize: 14, fontWeight: '500', marginTop: 12, textAlign: 'center' },
});
