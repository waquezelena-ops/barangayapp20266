import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Bell, AlertTriangle } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { StaffModule } from '@presentation/screens/Staff/hooks/useStaffManagementData';

interface StaffHeaderProps {
  unreadStaffCount: number;
  signOut: () => void;
  setActiveTab: (tab: StaffModule) => void;
  pendingDocsCount: number;
  pendingVerificationsCount: number;
  pendingBenefitsCount: number;
  hasLowStock: boolean;
}

export const StaffHeader: React.FC<StaffHeaderProps> = ({
  unreadStaffCount,
  signOut,
  setActiveTab,
  pendingDocsCount,
  pendingVerificationsCount,
  pendingBenefitsCount,
  hasLowStock
}) => {
  return (
    <>
      <View style={styles.topAppBar}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <View>
          <Text style={styles.brand}>Staff Hub</Text>
          <Text style={styles.district}>Management Suite</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <TouchableOpacity style={{ position: 'relative' }} onPress={() => setActiveTab(StaffModule.Community)}>
             <Bell size={22} color="#1e3a8a" />
             {unreadStaffCount > 0 && (
               <View style={styles.notifBadge} />
             )}
          </TouchableOpacity>
          <TouchableOpacity onPress={signOut} style={styles.profileBtn}>
            <View style={styles.profileCircle}>
              <Text style={styles.profileInitial}>ST</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.statsBanner}>
         <View style={styles.bannerItem}>
            <Text style={styles.bannerVal}>{pendingDocsCount}</Text>
            <Text style={styles.bannerLabel}>PENDING DOCS</Text>
         </View>
         <View style={styles.divider} />
         <View style={styles.bannerItem}>
            <Text style={styles.bannerVal}>{pendingVerificationsCount}</Text>
            <Text style={styles.bannerLabel}>VERIFICATIONS</Text>
         </View>
         <View style={styles.divider} />
         <View style={styles.bannerItem}>
            <Text style={styles.bannerVal}>{pendingBenefitsCount}</Text>
            <Text style={styles.bannerLabel}>BENEFITS</Text>
         </View>
      </View>

      {hasLowStock && (
        <View style={styles.lowStockBanner}>
           <AlertTriangle size={16} color="#fff" />
           <Text style={styles.lowStockText}>CRITICAL: SOME ITEMS ARE BELOW MINIMUM STOCK LEVEL</Text>
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  topAppBar: { 
    height: 64, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    backgroundColor: 'rgba(255,255,255,0.7)',
    overflow: 'hidden'
  },
  brand: { fontSize: 18, fontWeight: '800', color: '#1e3a8a' },
  district: { fontSize: 10, color: '#757682', fontWeight: '700', letterSpacing: 1 },
  profileBtn: { padding: 4 },
  profileCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#006c49', justifyContent: 'center', alignItems: 'center' },
  profileInitial: { color: '#fff', fontSize: 12, fontWeight: '700' },
  notifBadge: { position: 'absolute', top: -4, right: -4, backgroundColor: '#ba1a1a', width: 14, height: 14, borderRadius: 7, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  statsBanner: { backgroundColor: '#1e3a8a', padding: 20, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  bannerItem: { alignItems: 'center' },
  bannerVal: { fontSize: 24, fontWeight: '800', color: '#fff' },
  bannerLabel: { fontSize: 8, fontWeight: '800', color: 'rgba(255,255,255,0.6)', marginTop: 4, letterSpacing: 1 },
  divider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.1)' },
  lowStockBanner: { backgroundColor: '#ba1a1a', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, gap: 8 },
  lowStockText: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
});
