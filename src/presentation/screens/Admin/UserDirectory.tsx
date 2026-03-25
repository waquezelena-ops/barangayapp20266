import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Modal, 
  Dimensions 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Search, 
  UserPlus, 
  Filter, 
  MoreVertical, 
  Shield, 
  User, 
  Mail, 
  Smartphone, 
  Users, 
  ShieldCheck, 
  History, 
  Settings, 
  ChevronDown, 
  ShieldAlert,
  FileText,
  ChevronLeft
} from 'lucide-react-native';
import { useAuth } from '@core/context/AuthContext';
import { supabase } from '@core/services/supabase';
import { OfflineSyncService } from '@core/services/OfflineSyncService';
import { toastService } from '@core/services/toastService';
import DocumentReview from '@presentation/screens/Staff/DocumentReview';

const { width } = Dimensions.get('window');

export default function AdminDirectory({ onBack }: { onBack?: () => void }) {
  const { signOut } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('directory');
  const [profiles, setProfiles] = useState<any[]>([]);
  const [pendingDocs, setPendingDocs] = useState<any[]>([]);
  const [queuedActions, setQueuedActions] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: p } = await supabase.from('profiles').select('*');
    const { data: d } = await supabase.from('documents').select('*').eq('status', 'pending');
    setProfiles(p || []);
    setPendingDocs(d || []);
    loadQueue();
  };

  const loadQueue = async () => {
    const queue = await OfflineSyncService.getQueue();
    // Filter for role updates (profiles table mutations)
    const filtered = queue.filter(q => q.table === 'profiles')
                          .map(q => ({ ...q.data, isOffline: true, queuedId: q.queuedAt }));
    setQueuedActions(filtered);
  };

  const handleUpdateRole = async (newRole: string) => {
    if (!selectedUser) return;
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', selectedUser.id);
      
      if (error) throw error;
      fetchData();
    } catch (e) {
      console.log("[Admin] Role update failed, queuing...");
      const queued = await OfflineSyncService.queueRequest('profiles', { id: selectedUser.id, role: newRole });
      if (queued) {
        toastService.show({ type: 'info', title: 'Action Queued', message: 'Role update will sync when online.' });
        loadQueue();
      }
    }
    setSelectedUser(null);
  };

  const stats = [
    { title: 'Total Residents', value: profiles.length.toString(), icon: <Users size={20} color="#00236f" />, trend: '+12 this week' },
    { title: 'Pending Docs', value: pendingDocs.length.toString(), icon: <FileText size={20} color="#00236f" />, trend: 'Needs Approval' },
    { title: 'Recent Activity', value: '142', icon: <History size={20} color="#00236f" />, trend: 'Logs Verified' },
  ];

  const renderItem = ({ item }: any) => (
    <View style={styles.userCard}>
      <View style={styles.cardLeft}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarPlaceholder}>
             <Text style={styles.avatarText}>{item.fullname?.charAt(0) || '?'}</Text>
          </View>
          <View style={[styles.statusDot, { backgroundColor: item.status === 'verified' ? '#006c49' : '#757682' }]} />
        </View>
        <View style={styles.userMeta}>
          <Text style={styles.userName}>{item.fullname}</Text>
          <View style={styles.roleRow}>
             <View style={[styles.roleBadge, { backgroundColor: item.role === 'admin' ? '#8600111a' : (item.role === 'staff' ? '#6cf8bb33' : '#f3f4f6') }]}>
                <Text style={[styles.roleLabel, { color: item.role === 'admin' ? '#860011' : (item.role === 'staff' ? '#00714d' : '#444651') }]}>{item.role?.toUpperCase()}</Text>
             </View>
             {item.isQueued && (
               <View style={[styles.roleBadge, { backgroundColor: '#fff7ed', marginLeft: 4 }]}>
                 <Text style={[styles.roleLabel, { color: '#c2410c' }]}>PENDING SYNC</Text>
               </View>
             )}
             <Text style={styles.brgyId}>{item.brgyid}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.cardRight}>
        <TouchableOpacity style={styles.promoteBtn} onPress={() => setSelectedUser(item)}>
          <Text style={styles.promoteBtnText}>PROMOTE ROLE</Text>
          <ChevronDown size={14} color="#1e3a8a" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.moreBtn}>
           <MoreVertical size={20} color="#757682" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDocument = ({ item }: any) => (
    <TouchableOpacity style={styles.userCard} onPress={() => setSelectedDocument(item)}>
       <View style={styles.cardLeft}>
        <View style={styles.avatarPlaceholder}>
           <FileText size={24} color="#00236f" />
        </View>
        <View style={styles.userMeta}>
           <Text style={styles.userName}>{item.type}</Text>
           <Text style={styles.brgyId}>{item.residentid} • {item.date}</Text>
        </View>
      </View>
      <View style={styles.cardRight}>
         <View style={styles.promoteBtn}>
            <Text style={styles.promoteBtnText}>REVIEW</Text>
         </View>
      </View>
    </TouchableOpacity>
  );

  if (selectedDocument) {
    return <DocumentReview item={selectedDocument} onBack={() => { setSelectedDocument(null); fetchData(); }} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topAppBar}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={{ padding: 8, marginRight: 8 }}>
            <ChevronLeft size={24} color="#00236f" />
          </TouchableOpacity>
        )}
        <Text style={styles.brand}>Barangay Hub</Text>
        <View style={styles.topActions}>
          <TouchableOpacity style={styles.iconBtn}>
            <Search size={20} color="#444651" />
          </TouchableOpacity>
          <TouchableOpacity onPress={signOut} style={styles.profileBtn}>
            <View style={styles.profileCircle}>
              <Text style={styles.profileInitial}>AD</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.pageHeader}>
          <View>
            <Text style={{ fontSize: 28, fontWeight: '800', color: '#191c1e', letterSpacing: -0.5 }}>Management Portal</Text>
            <Text style={styles.headerSubtitle}>Manage resident roles and cross-check official document requests.</Text>
          </View>
          <View style={styles.headerBtns}>
             <TouchableOpacity style={styles.filterBtn}>
                <Filter size={18} color="#444651" />
                <Text style={styles.filterBtnText}>Filters</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.inviteBtn}>
                <UserPlus size={18} color="#fff" />
                <Text style={styles.inviteBtnText}>Invite Member</Text>
             </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tabNav}>
            <TouchableOpacity style={[styles.tabBtn, activeTab === 'directory' && styles.tabBtnActive]} onPress={() => setActiveTab('directory')}>
               <Text style={[styles.tabBtnText, activeTab === 'directory' && styles.tabBtnTextActive]}>USER DIRECTORY</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tabBtn, activeTab === 'documents' && styles.tabBtnActive]} onPress={() => setActiveTab('documents')}>
               <Text style={[styles.tabBtnText, activeTab === 'documents' && styles.tabBtnTextActive]}>PENDING DOCUMENTS</Text>
               {pendingDocs.length > 0 && <View style={styles.miniBadge}><Text style={styles.miniBadgeText}>{pendingDocs.length}</Text></View>}
            </TouchableOpacity>
        </View>

         <View style={styles.directorySection}>
            {activeTab === 'directory' ? (
               <FlatList
                  data={[
                    ...queuedActions.map(q => ({ ...q, isQueued: true, fullname: profiles.find(p => p.id === q.id)?.fullname || 'User Update' })),
                    ...(profiles || []).filter((r: any) => r && (r.fullname || r.fullName) && (r.fullname || r.fullName).toLowerCase().includes((search || '').toLowerCase()))
                  ]}
                  keyExtractor={(item, index) => item.id || `queued-${index}`}
                  renderItem={renderItem}
                  scrollEnabled={false}
               />
            ) : (
               <FlatList
                  data={pendingDocs}
                  keyExtractor={item => item.id}
                  renderItem={renderDocument}
                  scrollEnabled={false}
                  ListEmptyComponent={<Text style={styles.emptyText}>No pending document requests.</Text>}
               />
            )}
         </View>

        <View style={styles.statsGrid}>
          {stats.map((stat, idx) => (
            <View key={idx} style={styles.statCard}>
              <View style={styles.statHeader}>
                <Text style={styles.statTitle}>{stat.title.toUpperCase()}</Text>
                {stat.icon}
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={[styles.statTrend, { color: idx === 0 ? '#006c49' : '#444651' }]}>{stat.trend}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Nav Mockup */}
      <View style={styles.bottomNav}>
         <TouchableOpacity style={styles.navItemActive}>
            <Users size={24} color="#001d4a" />
            <Text style={styles.navTextActive}>DIRECTORY</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem}>
            <ShieldAlert size={24} color="#44474e" />
            <Text style={styles.navText}>ROLES</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem}>
            <History size={24} color="#44474e" />
            <Text style={styles.navText}>ACTIVITY</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem}>
            <Settings size={24} color="#44474e" />
            <Text style={styles.navText}>SETTINGS</Text>
         </TouchableOpacity>
      </View>

      {/* Promotion Modal */}
      <Modal visible={!!selectedUser} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Update Role: {selectedUser?.fullname}</Text>
            <TouchableOpacity style={styles.roleOption} onPress={() => handleUpdateRole('resident')}>
              <Text style={styles.roleText}>Resident (Level 1)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.roleOption} onPress={() => handleUpdateRole('staff')}>
              <Text style={styles.roleText}>General Staff (Level 2)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.roleOption} onPress={() => handleUpdateRole('official')}>
              <Text style={styles.roleText}>Barangay Official (Level 3)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.roleOption, { borderBottomWidth: 0 }]} onPress={() => handleUpdateRole('admin')}>
              <Text style={styles.roleText}>System Admin (Level 4)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedUser(null)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  topAppBar: { height: 64, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, backgroundColor: 'rgba(248, 249, 251, 0.8)' },
  brand: { fontSize: 20, fontWeight: '800', color: '#1E3A8A' },
  topActions: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { padding: 10 },
  profileBtn: { marginLeft: 10 },
  profileCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#1e3a8a', justifyContent: 'center', alignItems: 'center' },
  profileInitial: { color: '#fff', fontSize: 13, fontWeight: '700' },
  scrollContent: { padding: 20, paddingBottom: 120 },
  pageHeader: { marginBottom: 30 },
  headerSubtitle: { color: '#444651', fontSize: 14, marginTop: 4, lineHeight: 20 },
  headerBtns: { flexDirection: 'row', marginTop: 20, gap: 12 },
  tabNav: { flexDirection: 'row', gap: 16, marginBottom: 24, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  tabBtn: { paddingVertical: 8, paddingHorizontal: 4, position: 'relative' },
  tabBtnActive: { borderBottomWidth: 2, borderBottomColor: '#001d4a' },
  tabBtnText: { fontSize: 13, fontWeight: '700', color: '#757682' },
  tabBtnTextActive: { color: '#001d4a' },
  miniBadge: { position: 'absolute', top: 0, right: -16, backgroundColor: '#ba1a1a', width: 16, height: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  miniBadgeText: { color: '#fff', fontSize: 9, fontWeight: '900' },
  filterBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e7e8ea', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 100, gap: 8 },
  filterBtnText: { color: '#444651', fontWeight: '600', fontSize: 14 },
  inviteBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#00236f', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 100, gap: 8 },
  inviteBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  directorySection: { marginBottom: 40 },
  userCard: { backgroundColor: '#fff', padding: 16, borderRadius: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: 'rgba(117, 118, 130, 0.05)' },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatarContainer: { position: 'relative' },
  avatarPlaceholder: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 18, fontWeight: '700', color: '#00236f' },
  statusDot: { position: 'absolute', bottom: -1, right: -1, width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#fff' },
  userMeta: { marginLeft: 16, flex: 1 },
  userName: { fontSize: 18, fontWeight: '700', color: '#191c1e' },
  roleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 8 },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  roleLabel: { fontSize: 10, fontWeight: '800' },
  brgyId: { fontSize: 10, color: '#757682', fontWeight: '700' },
  cardRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  promoteBtn: { backgroundColor: 'rgba(30, 58, 138, 0.08)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 4 },
  promoteBtnText: { fontSize: 10, fontWeight: '800', color: '#1e3a8a' },
  moreBtn: { padding: 8 },
  statsGrid: { gap: 16 },
  statCard: { backgroundColor: '#f3f4f6', padding: 20, borderRadius: 24 },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  statTitle: { fontSize: 11, fontWeight: '800', color: '#757682', letterSpacing: 1 },
  statValue: { fontSize: 28, fontVariant: ['tabular-nums'], fontWeight: '800', color: '#191c1e' },
  statTrend: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, backgroundColor: 'rgba(255, 255, 255, 0.9)', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingBottom: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.05, shadowRadius: 24 },
  navItem: { alignItems: 'center', padding: 8 },
  navItemActive: { alignItems: 'center', paddingHorizontal: 16, paddingVertical: 6, backgroundColor: '#D1E2FF', borderRadius: 16 },
  navText: { fontSize: 10, fontWeight: '600', color: '#44474e', marginTop: 4 },
  navTextActive: { fontSize: 10, fontWeight: '700', color: '#001d4a', marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(25, 28, 30, 0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  modalHandle: { width: 40, height: 4, backgroundColor: '#e1e2e4', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#191c1e', marginBottom: 24, textAlign: 'center' },
  roleOption: { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#edeef0' },
  roleText: { fontSize: 16, fontWeight: '600', color: '#191c1e' },
  cancelBtn: { marginTop: 12, backgroundColor: '#f3f4f6', padding: 16, borderRadius: 16, alignItems: 'center' },
  cancelBtnText: { color: '#191c1e', fontWeight: '700', fontSize: 16 },
  emptyText: { color: '#757682', fontSize: 14, textAlign: 'center', marginTop: 20, fontWeight: '500' }
});
