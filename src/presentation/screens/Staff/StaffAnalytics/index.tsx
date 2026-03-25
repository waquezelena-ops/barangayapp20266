import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Download } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';
import { 
  MetricCards, RevenueSection, TrendsSection, 
  ServiceDistribution, InventoryHealth, ActiveEmergencies 
} from '../components/AnalyticsModules';
import { useStaffAnalytics } from '../hooks/useStaffAnalytics';

interface StaffAnalyticsProps {
  profiles: any[];
  documents: any[];
  sos: any[];
  inventory: any[];
  benefits: any[];
  configs?: any;
}

export default function StaffAnalytics({ profiles, documents, sos, inventory, benefits, configs = {} }: StaffAnalyticsProps) {
  const { revenue, revenueByType, requestTrends, serviceDist, handleExport } = useStaffAnalytics(
    profiles, documents, sos, inventory, benefits, configs
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
      <View style={styles.header}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <View>
          <Text style={styles.title}>Analytics Hub</Text>
          <Text style={styles.subtitle}>Real-time system insights</Text>
        </View>
        <TouchableOpacity style={styles.exportBtn} onPress={handleExport}>
          <Download size={18} color="#fff" />
          <Text style={styles.exportText}>EXPORT</Text>
        </TouchableOpacity>
      </View>

      <Animatable.View animation="fadeInUp" duration={800} delay={100}>
        <MetricCards revenue={revenue} profiles={profiles} documents={documents} />
        <RevenueSection revenueByType={revenueByType} />
        <TrendsSection requestTrends={requestTrends} />
        <ServiceDistribution serviceDist={serviceDist} />
        <InventoryHealth inventory={inventory} />
        <ActiveEmergencies sos={sos} />
      </Animatable.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 24, 
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.7)',
    height: 80,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)'
  },
  title: { fontSize: 22, fontWeight: '900', color: '#001d4a' },
  subtitle: { fontSize: 12, fontWeight: '700', color: '#757682', letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 2 },
  exportBtn: { backgroundColor: '#1e3a8a', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, gap: 8 },
  exportText: { color: '#fff', fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
});
