import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { LayoutDashboard, Users, FileText, ShieldAlert, Package, TrendingUp, Clock, History } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { StaffModule } from '@presentation/screens/Staff/hooks/useStaffManagementData';

const { width } = Dimensions.get('window');

interface StaffDashboardHomeProps {
  setActiveTab: (tab: StaffModule) => void;
  setHealthSubTab: (tab: 'appointments' | 'medicines' | 'records') => void;
  setShowEmergency: (val: boolean) => void;
  profiles: any[];
  pendingDocsCount: number;
  activeSosCount: number;
  pendingMedRequestsCount: number;
  recentActivity: any[];
}

export const StaffDashboardHome: React.FC<StaffDashboardHomeProps> = ({
  setActiveTab,
  setHealthSubTab,
  setShowEmergency,
  profiles,
  pendingDocsCount,
  activeSosCount,
  pendingMedRequestsCount,
  recentActivity
}) => {
  return (
    <ScrollView contentContainerStyle={styles.listContent}>
      <Animatable.Text animation="fadeInLeft" duration={800} style={styles.sectionHeading}>Command Overview</Animatable.Text>
      
      <View style={styles.dashboardGrid}>
        <Animatable.View animation="fadeInUp" duration={800} delay={100} style={{ width: (width - 52) / 2 }}>
          <TouchableOpacity style={styles.dashCard} onPress={() => setActiveTab(StaffModule.Verifications)}>
             <View style={[styles.dashIconBox, { backgroundColor: '#f0f9ff' }]}>
                <Users size={20} color="#0369a1" />
             </View>
             <Text style={styles.dashVal}>{profiles.length}</Text>
             <Text style={styles.dashLabel}>TOTAL RESIDENTS</Text>
             <View style={styles.trendRow}>
                <TrendingUp size={10} color="#006c49" />
                <Text style={styles.trendText}>+2.4%</Text>
             </View>
          </TouchableOpacity>
        </Animatable.View>

        <Animatable.View animation="fadeInUp" duration={800} delay={200} style={{ width: (width - 52) / 2 }}>
          <TouchableOpacity style={styles.dashCard} onPress={() => setActiveTab(StaffModule.Documents)}>
             <View style={[styles.dashIconBox, { backgroundColor: '#f0fdf4' }]}>
                <FileText size={20} color="#166534" />
             </View>
             <Text style={styles.dashVal}>{pendingDocsCount}</Text>
             <Text style={styles.dashLabel}>PENDING DOCS</Text>
             <View style={styles.trendRow}>
                <Clock size={10} color="#166534" />
                <Text style={[styles.trendText, { color: '#166534' }]}>AVG 4H</Text>
             </View>
          </TouchableOpacity>
        </Animatable.View>

        <Animatable.View animation="fadeInUp" duration={800} delay={300} style={{ width: (width - 52) / 2 }}>
          <TouchableOpacity 
            style={[styles.dashCard, activeSosCount > 0 && { backgroundColor: '#fff1f2', borderColor: '#fda4af', borderWidth: 1 }]} 
            onPress={() => setActiveTab(StaffModule.Emergency)}
          >
             <View style={[styles.dashIconBox, { backgroundColor: activeSosCount > 0 ? '#ffe4e6' : '#f3f4f6' }]}>
                <ShieldAlert size={20} color={activeSosCount > 0 ? '#e11d48' : '#757682'} />
             </View>
             <Text style={[styles.dashVal, activeSosCount > 0 && { color: '#e11d48' }]}>{activeSosCount}</Text>
             <Text style={styles.dashLabel}>ACTIVE SOS</Text>
          </TouchableOpacity>
        </Animatable.View>

        <Animatable.View animation="fadeInUp" duration={800} delay={400} style={{ width: (width - 52) / 2 }}>
          <TouchableOpacity style={styles.dashCard} onPress={() => { setActiveTab(StaffModule.Health); setHealthSubTab('medicines'); }}>
             <View style={[styles.dashIconBox, { backgroundColor: '#fff7ed' }]}>
                <Package size={20} color="#c2410c" />
             </View>
             <Text style={styles.dashVal}>{pendingMedRequestsCount}</Text>
             <Text style={styles.dashLabel}>MED REQUESTS</Text>
          </TouchableOpacity>
        </Animatable.View>
      </View>

      <Animatable.View animation="fadeInUp" duration={800} delay={500} style={styles.activitySection}>
         <View style={styles.activityHeader}>
            <History size={18} color="#191c1e" />
            <Text style={styles.activityTitle}>Recent Activity</Text>
         </View>
         
         {recentActivity.map((item, idx) => (
           <View key={item.id || idx} style={styles.activityItem}>
              <View style={styles.activityDot} />
              <View style={{ flex: 1 }}>
                 <Text style={styles.activityText}>
                    <Text style={{ fontWeight: '700' }}>{item.profiles?.fullname || 'Resident'}</Text>
                    {' '}requested{' '}
                    <Text style={{ color: '#1e3a8a', fontWeight: '600' }}>{item.type || item.category || item.benefit_programs?.name || 'Service'}</Text>
                 </Text>
                 <Text style={styles.activityTime}>{new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
              </View>
           </View>
         ))}
      </Animatable.View>

      <Animatable.Text animation="fadeInLeft" duration={800} delay={600} style={[styles.sectionHeading, { marginTop: 24 }]}>Quick Actions</Animatable.Text>
      <Animatable.View animation="fadeInUp" duration={800} delay={700} style={styles.quickActionsGrid}>
         <TouchableOpacity style={styles.quickActionBtn} onPress={() => setShowEmergency(true)}>
            <ShieldAlert size={18} color="#fff" />
            <Text style={styles.quickActionText}>SOS COMMAND</Text>
         </TouchableOpacity>
         <TouchableOpacity style={[styles.quickActionBtn, { backgroundColor: '#00236f' }]} onPress={() => setActiveTab(StaffModule.Inventory)}>
            <Package size={18} color="#fff" />
            <Text style={styles.quickActionText}>INVENTORY</Text>
         </TouchableOpacity>
      </Animatable.View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  listContent: { padding: 20, paddingBottom: 100 },
  sectionHeading: { fontSize: 13, fontWeight: '900', color: '#757682', marginBottom: 16, letterSpacing: 1 },
  dashboardGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24, marginTop: 10 },
  dashCard: { 
    width: (width - 52) / 2, 
    backgroundColor: 'rgba(255,255,255,0.8)', 
    padding: 20, 
    borderRadius: 28, 
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 8 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 15, 
    elevation: 2 
  },
  dashIconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  dashVal: { fontSize: 24, fontWeight: '800', color: '#191c1e' },
  dashLabel: { fontSize: 8, fontWeight: '800', color: '#757682', marginTop: 4, letterSpacing: 1 },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  trendText: { fontSize: 11, fontWeight: '800', color: '#006c49' },
  activitySection: { 
    backgroundColor: 'rgba(255,255,255,0.8)', 
    borderRadius: 28, 
    padding: 24, 
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 8 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 15, 
    elevation: 2 
  },
  activityHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  activityTitle: { fontSize: 16, fontWeight: '700', color: '#191c1e' },
  activityItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 16 },
  activityDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#1e3a8a', marginTop: 4 },
  activityText: { fontSize: 13, color: '#444651' },
  activityTime: { fontSize: 10, color: '#757682', marginTop: 2 },
  quickActionsGrid: { flexDirection: 'row', gap: 12, marginTop: 12 },
  quickActionBtn: { flex: 1, height: 56, backgroundColor: '#ba1a1a', borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  quickActionText: { color: '#fff', fontSize: 11, fontWeight: '900', letterSpacing: 1 },
});
