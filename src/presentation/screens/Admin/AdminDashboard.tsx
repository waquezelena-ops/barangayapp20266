import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Users, 
  History, 
  Settings, 
  ShieldCheck, 
  ChevronRight,
  LogOut,
  Activity
} from 'lucide-react-native';
import { useAuth } from '@core/context/AuthContext';
import UserDirectory from './UserDirectory';
import AuditTrail from './AuditTrail';
import SystemConfig from './SystemConfig';

export default function AdminDashboard() {
  const { signOut } = useAuth();
  const [currentView, setCurrentView] = useState<'hub' | 'users' | 'audit' | 'config'>('hub');

  if (currentView === 'users') return <UserDirectory onBack={() => setCurrentView('hub')} />;
  if (currentView === 'audit') return <AuditTrail onBack={() => setCurrentView('hub')} />;
  if (currentView === 'config') return <SystemConfig onBack={() => setCurrentView('hub')} />;

  const NavCard = ({ icon, title, sub, onPress, color }: any) => (
    <TouchableOpacity style={styles.navCard} onPress={onPress}>
       <View style={[styles.iconBg, { backgroundColor: color + '15' }]}>
          {React.cloneElement(icon, { color: color })}
       </View>
       <View style={styles.cardMeta}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardSub}>{sub}</Text>
       </View>
       <ChevronRight size={20} color="#c5c5d3" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
         <View>
            <Text style={styles.brand}>Admin Terminal</Text>
            <Text style={styles.role}>LEVEL 4 ACCESS • ENCRYPTED</Text>
         </View>
         <TouchableOpacity onPress={signOut} style={styles.logoutBtn}>
            <LogOut size={20} color="#ba1a1a" />
         </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
         <View style={styles.statusBanner}>
            <View style={styles.statusItem}>
               <Activity size={18} color="#fff" />
               <Text style={styles.statusText}>99.9% UPTIME</Text>
            </View>
            <View style={styles.statusItem}>
               <ShieldCheck size={18} color="#fff" />
               <Text style={styles.statusText}>SECURE SYNC</Text>
            </View>
         </View>

         <Text style={styles.sectionHeading}>System Controls</Text>
         <NavCard 
           icon={<Users size={24} />}
           title="User Directory"
           sub="Manage roles, verify residents, and ban accounts."
           onPress={() => setCurrentView('users')}
           color="#1e3a8a"
         />
         <NavCard 
           icon={<History size={24} />}
           title="Audit Trail"
           sub="Review system-wide actions for accountability."
           onPress={() => setCurrentView('audit')}
           color="#006c49"
         />
         <NavCard 
           icon={<Settings size={24} />}
           title="System Configuration"
           sub="Global toggles for SOS, intervals, and sync."
           onPress={() => setCurrentView('config')}
           color="#c2410c"
         />

         <View style={styles.statsRow}>
            <View style={styles.statBox}>
               <Text style={styles.statVal}>1.2k</Text>
               <Text style={styles.statLabel}>TOTAL USERS</Text>
            </View>
            <View style={styles.statBox}>
               <Text style={styles.statVal}>8</Text>
               <Text style={styles.statLabel}>ACTIVE STAFF</Text>
            </View>
         </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  topBar: { height: 72, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, backgroundColor: '#fff' },
  brand: { fontSize: 20, fontWeight: '900', color: '#191c1e', letterSpacing: -0.5 },
  role: { fontSize: 10, fontWeight: '800', color: '#ba1a1a', letterSpacing: 1, marginTop: 2 },
  logoutBtn: { padding: 8, backgroundColor: '#ffdad6', borderRadius: 12 },
  content: { padding: 20 },
  statusBanner: { backgroundColor: '#191c1e', borderRadius: 24, padding: 16, flexDirection: 'row', justifyContent: 'space-around', marginBottom: 24 },
  statusItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  sectionHeading: { fontSize: 14, fontWeight: '800', color: '#757682', letterSpacing: 1, marginBottom: 16, textTransform: 'uppercase' },
  navCard: { backgroundColor: '#fff', borderRadius: 28, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.03, shadowRadius: 20, elevation: 2 },
  iconBg: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  cardMeta: { flex: 1, marginLeft: 16 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#191c1e' },
  cardSub: { fontSize: 13, color: '#757682', marginTop: 4, lineHeight: 18 },
  statsRow: { flexDirection: 'row', gap: 16, marginTop: 8 },
  statBox: { flex: 1, backgroundColor: '#fff', borderRadius: 24, padding: 20, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  statVal: { fontSize: 24, fontWeight: '900', color: '#1e3a8a' },
  statLabel: { fontSize: 9, fontWeight: '800', color: '#757682', marginTop: 4, letterSpacing: 0.5 },
});
