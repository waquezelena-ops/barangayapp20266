import React from 'react';
import { 
  View, Text, StyleSheet, ScrollView, 
  TouchableOpacity, ActivityIndicator 
} from 'react-native';
import { Warehouse, Package, ChevronLeft } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import * as Animatable from 'react-native-animatable';
import { DisasterStatsHeader, CenterList, ReliefEventList } from '../components/DisasterCenterModules';
import { useDisasterCenter } from '../hooks/useDisasterCenter';

export default function DisasterCenter() {
  const {
    loading, centers, events, activeTab, setActiveTab,
    stats, updateOccupancy
  } = useDisasterCenter();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00236f" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <Text style={styles.headerTitle}>Disaster Center</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animatable.View animation="fadeIn" duration={800}>
          <DisasterStatsHeader stats={stats} />

          <View style={styles.tabs}>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'centers' && styles.tabActive]}
              onPress={() => setActiveTab('centers')}
            >
              <Warehouse size={18} color={activeTab === 'centers' ? '#fff' : '#757682'} />
              <Text style={[styles.tabText, activeTab === 'centers' && styles.tabTextActive]}>Centers</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'relief' && styles.tabActive]}
              onPress={() => setActiveTab('relief')}
            >
              <Package size={18} color={activeTab === 'relief' ? '#fff' : '#757682'} />
              <Text style={[styles.tabText, activeTab === 'relief' && styles.tabTextActive]}>Relief</Text>
            </TouchableOpacity>
          </View>

          {activeTab === 'centers' ? (
            <CenterList centers={centers} onUpdateOccupancy={updateOccupancy} />
          ) : (
            <ReliefEventList events={events} />
          )}
        </Animatable.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { 
    height: 64, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingHorizontal: 16, 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(0,0,0,0.05)' 
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#00236f' },
  scrollContent: { paddingBottom: 100 },
  tabs: { flexDirection: 'row', marginHorizontal: 16, marginTop: 16, marginBottom: 16, backgroundColor: '#fff', padding: 4, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 1 },
  tab: { flex: 1, flexDirection: 'row', height: 44, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12 },
  tabActive: { backgroundColor: '#00236f' },
  tabText: { fontSize: 13, fontWeight: '700', color: '#757682' },
  tabTextActive: { color: '#fff' },
});
