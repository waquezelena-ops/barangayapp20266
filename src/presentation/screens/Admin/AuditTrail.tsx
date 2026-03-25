import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Search, 
  Filter, 
  History, 
  UserCheck, 
  ShieldAlert, 
  FileText, 
  ChevronRight,
  ChevronLeft
} from 'lucide-react-native';

interface AuditLog {
  id: string;
  action: string;
  actor: string;
  subject: string;
  timestamp: string;
  type: 'security' | 'operation' | 'admin';
}

const mockLogs: AuditLog[] = [
  { id: '1', action: 'Role Promotion', actor: 'Admin (AD-001)', subject: 'Resident #452 -> Staff', timestamp: '2024-03-23 10:15 AM', type: 'admin' },
  { id: '2', action: 'SOS Dispatch', actor: 'Staff (ST-002)', subject: 'Case #SOS-901', timestamp: '2024-03-23 09:44 AM', type: 'operation' },
  { id: '3', action: 'Identity Verified', actor: 'Staff (ST-005)', subject: 'Elena Rodriguez', timestamp: '2024-03-23 09:12 AM', type: 'operation' },
  { id: '4', action: 'System Config Change', actor: 'Admin (AD-001)', subject: 'SOS Sensitivity -> High', timestamp: '2024-03-22 04:30 PM', type: 'security' },
  { id: '5', action: 'New User Registered', actor: 'System', subject: 'A. Mabini', timestamp: '2024-03-22 02:15 PM', type: 'admin' },
];

export default function AuditTrail({ onBack }: { onBack: () => void }) {
  const [search, setSearch] = useState('');
  const [logs, setLogs] = useState(mockLogs);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'security': return <ShieldAlert size={18} color="#ba1a1a" />;
      case 'admin': return <UserCheck size={18} color="#00236f" />;
      default: return <FileText size={18} color="#006c49" />;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={24} color="#00236f" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>System Audit Trail</Text>
        <History size={20} color="#00236f" />
      </View>

      {/* Search & Filter */}
      <View style={styles.searchBar}>
        <View style={styles.searchInputBox}>
           <Search size={18} color="#757682" />
           <TextInput 
             style={styles.input} 
             placeholder="Search actions or actors..." 
             value={search}
             onChangeText={setSearch}
           />
        </View>
        <TouchableOpacity style={styles.filterBtn}>
           <Filter size={18} color="#191c1e" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={logs.filter(l => l.action.toLowerCase().includes(search.toLowerCase()) || l.actor.toLowerCase().includes(search.toLowerCase()))}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.logCard}>
             <View style={styles.logLeft}>
                <View style={[styles.iconBg, { backgroundColor: item.type === 'security' ? '#ffdad6' : (item.type === 'admin' ? '#dce1ff' : '#6cf8bb44') }]}>
                   {getTypeIcon(item.type)}
                </View>
                <View style={styles.logMeta}>
                   <View style={styles.logHeaderRow}>
                      <Text style={styles.logAction}>{item.action.toUpperCase()}</Text>
                      <Text style={styles.logTime}>{item.timestamp}</Text>
                   </View>
                   <Text style={styles.logSubject}>{item.subject}</Text>
                   <Text style={styles.logActor}>Performed by: {item.actor}</Text>
                </View>
             </View>
             <ChevronRight size={18} color="#c5c5d3" />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#edeef0' },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#191c1e' },
  searchBar: { padding: 16, flexDirection: 'row', gap: 12, backgroundColor: '#fff' },
  searchInputBox: { flex: 1, height: 48, backgroundColor: '#f3f4f6', borderRadius: 12, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 10 },
  input: { flex: 1, fontSize: 14, color: '#191c1e' },
  filterBtn: { width: 48, height: 48, backgroundColor: '#f3f4f6', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  logCard: { backgroundColor: '#fff', padding: 16, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  logLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 16 },
  iconBg: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  logMeta: { flex: 1 },
  logHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  logAction: { fontSize: 10, fontWeight: '800', color: '#757682', letterSpacing: 0.5 },
  logTime: { fontSize: 10, color: '#757682' },
  logSubject: { fontSize: 15, fontWeight: '700', color: '#191c1e' },
  logActor: { fontSize: 12, color: '#444651', marginTop: 2 },
});
