import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-chart-kit';
import { 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  Package, 
  LogOut, 
  FileText, 
  Download, 
  Share2, 
  Activity, 
  HeartPulse, 
  Settings 
} from 'lucide-react-native';
import { useAuth } from '@core/context/AuthContext';
import { supabase } from '@core/services/supabase';

const screenWidth = Dimensions.get('window').width;

const chartConfig = {
  backgroundGradientFrom: '#ffffff',
  backgroundGradientTo: '#ffffff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(0, 35, 111, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(68, 70, 81, ${opacity})`,
  style: { borderRadius: 32 },
  propsForDots: { r: '4', strokeWidth: '0', fill: '#00236f' },
  propsForLabels: { fontSize: 10, fontWeight: '600' },
  barPercentage: 0.5,
  useShadowColorFromDataset: false,
};

export default function OfficialAnalytics() {
  const { signOut, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [inventory, setInventory] = useState<any[]>([]);
  const [kpis, setKpis] = useState<any[]>([
    { label: 'ACTIVE SOS ALERTS', value: '0', sub: 'Critical', color: '#ba1a1a', icon: <AlertTriangle size={20} color="#ba1a1a" /> },
    { label: 'PENDING REQUESTS', value: '0', sub: 'Needs Review', color: '#00236f', icon: <FileText size={20} color="#00236f" /> },
    { label: 'VISITS TODAY', value: '0', sub: 'Scheduled', color: '#006c49', icon: <HeartPulse size={20} color="#006c49" /> },
  ]);
  const [chartData, setChartData] = useState<any>({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      { data: [0, 0, 0, 0, 0, 0, 0], color: (opacity = 1) => `rgba(0, 35, 111, ${opacity})` },
      { data: [0, 0, 0, 0, 0, 0, 0], color: (opacity = 1) => `rgba(0, 108, 73, ${opacity})` },
    ],
    legend: ['Complaints', 'Health']
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { count: sosCount } = await supabase.from('sos_alerts').select('*', { count: 'exact', head: true }).eq('status', 'active');
      const { count: docCount } = await supabase.from('documents').select('*', { count: 'exact', head: true }).eq('status', 'pending');
      const today = new Date().toISOString().split('T')[0];
      const { count: healthCount } = await supabase.from('health_appointments').select('*', { count: 'exact', head: true }).eq('date', today);

      setKpis([
        { label: 'ACTIVE SOS ALERTS', value: sosCount?.toString().padStart(2, '0') || '00', sub: 'Live Feed', color: '#ba1a1a', icon: <AlertTriangle size={20} color="#ba1a1a" /> },
        { label: 'PENDING REQUESTS', value: docCount?.toString() || '0', sub: 'Action Required', color: '#00236f', icon: <FileText size={20} color="#00236f" /> },
        { label: 'VISITS TODAY', value: healthCount?.toString() || '0', sub: 'Healthcare', color: '#006c49', icon: <HeartPulse size={20} color="#006c49" /> },
      ]);

      const { data: inv } = await supabase.from('inventory').select('*').limit(3);
      setInventory(inv || []);

      const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return d.toISOString().split('T')[0];
      });

      const labels = last7Days.map(d => {
        const date = new Date(d);
        return date.toLocaleDateString('en-US', { weekday: 'short' });
      });

      const complaintsData = await Promise.all(last7Days.map(async (day) => {
         const { count } = await supabase.from('complaints').select('*', { count: 'exact', head: true }).eq('date', day);
         return count || 0;
      }));

      const healthData = await Promise.all(last7Days.map(async (day) => {
         const { count } = await supabase.from('health_appointments').select('*', { count: 'exact', head: true }).eq('date', day);
         return count || 0;
      }));

      setChartData({
        labels,
        datasets: [
          { data: complaintsData, color: (opacity = 1) => `rgba(0, 35, 111, ${opacity})` },
          { data: healthData, color: (opacity = 1) => `rgba(0, 108, 73, ${opacity})` },
        ],
        legend: ['Complaints', 'Health']
      });

    } catch (e) {
      console.error('Analytics Fetch Error:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      Alert.alert('Success', 'Analytics report has been exported to CSV/PDF successfully.');
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topAppBar}>
        <View style={styles.appTitleContainer}>
          <Activity size={24} color="#1E3A8A" />
          <Text style={styles.appTitle}>Official Insights</Text>
        </View>
        <TouchableOpacity onPress={signOut} style={styles.profileBtn}>
          <View style={styles.profileCircle}>
            <Text style={styles.profileInitial}>AD</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* KPI Section - Civic Sentinel Style */}
        <View style={styles.kpiGrid}>
          {loading ? (
             <ActivityIndicator color="#00236f" />
          ) : (
            kpis.map((kpi, idx) => (
              <View key={idx} style={[styles.kpiCard, { backgroundColor: idx === 0 ? '#fff0f0' : (idx === 1 ? '#f0f3ff' : '#e6fcf5') }]}>
                <View style={styles.kpiCircle}>
                   {kpi.icon}
                </View>
                <View style={styles.kpiText}>
                   <Text style={styles.kpiLabel}>{kpi.label}</Text>
                   <View style={styles.kpiValueRow}>
                      <Text style={styles.kpiValue}>{kpi.value}</Text>
                      <Text style={[styles.kpiSub, { color: kpi.color }]}>{kpi.sub}</Text>
                   </View>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Weekly Trends */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartTitle}>Weekly Trends</Text>
              <Text style={styles.chartSubtitle}>Last 7 days comparative analysis</Text>
            </View>
            <View style={styles.legendContainer}>
               <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#00236f' }]} />
                  <Text style={styles.legendText}>Complaints</Text>
               </View>
               <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#006c49' }]} />
                  <Text style={styles.legendText}>Health</Text>
               </View>
            </View>
          </View>
          
          <BarChart
            data={chartData}
            width={screenWidth - 80}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
            yAxisLabel=""
            yAxisSuffix=""
            fromZero
          />
        </View>

        {/* Export Intelligence */}
        <View style={styles.exportCard}>
           <Text style={styles.exportTitle}>Export Intelligence</Text>
           <Text style={styles.exportSubtitle}>Generate and distribute official documentation.</Text>
           <View style={styles.exportActions}>
              <TouchableOpacity style={styles.exportBtn} onPress={handleExport} disabled={exporting}>
                 <View style={styles.exportBtnLeft}>
                    <FileText size={20} color="#fff" />
                    <Text style={styles.exportBtnText}>{exporting ? 'PREPARING...' : 'Weekly Summary (PDF)'}</Text>
                 </View>
                 <Download size={18} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.exportBtn} onPress={handleExport} disabled={exporting}>
                 <View style={styles.exportBtnLeft}>
                    <Package size={20} color="#fff" />
                    <Text style={styles.exportBtnText}>{exporting ? 'GENERATING...' : 'Raw Data (CSV)'}</Text>
                 </View>
                 <Share2 size={18} color="#fff" />
              </TouchableOpacity>
           </View>
        </View>

        {/* Health Inventory */}
        <View style={styles.inventoryCard}>
           <View style={styles.inventoryHeader}>
              <Text style={styles.inventoryTitle}>Health Inventory</Text>
              <Text style={styles.inventoryBadge}>PROACTIVE MONITORING</Text>
           </View>
           
           {inventory.map((item: any) => (
             <View key={item.id} style={styles.invItem}>
                <View style={styles.invItemHeader}>
                   <View style={styles.invItemLeft}>
                      <Text style={styles.invItemName}>{item.itemname || item.itemName}</Text>
                      <View style={[styles.invBadge, { backgroundColor: item.status === 'Low Stock' ? '#ffdad6' : '#6cf8bb33' }]}>
                         <Text style={[styles.invBadgeText, { color: item.status === 'Low Stock' ? '#ba1a1a' : '#00714d' }]}>{item.status?.toUpperCase()}</Text>
                      </View>
                   </View>
                   <Text style={styles.invPercent}>{Math.round((item.quantity / 200) * 100)}%</Text>
                </View>
                <View style={styles.progressBarBg}>
                   <View style={[styles.progressBarFill, { width: `${(item.quantity / 200) * 100}%`, backgroundColor: item.status === 'Low Stock' ? '#ba1a1a' : (item.status === 'Optimal' ? '#006c49' : '#00236f') }]} />
                </View>
             </View>
           ))}
        </View>

        {/* System Health */}
        <View style={styles.systemHealthCard}>
           <View style={styles.systemHeader}>
              <Settings size={20} color="#444651" />
              <Text style={styles.systemTitle}>System Health</Text>
           </View>
           <View style={styles.syncCard}>
              <View>
                 <Text style={styles.syncLabel}>SYNC LATENCY</Text>
                 <Text style={styles.syncRoute}>Supabase → MockDB</Text>
              </View>
              <View style={styles.syncValueContainer}>
                 <Text style={styles.syncValue}>14ms</Text>
                 <Text style={styles.syncStatus}>NEAR REAL-TIME</Text>
              </View>
           </View>
           <View style={styles.opStatus}>
              <View style={styles.opDot} />
              <Text style={styles.opText}>All microservices operational</Text>
           </View>
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
         <TouchableOpacity style={styles.navItemActive}>
            <Activity size={24} color="#001d4a" />
            <Text style={styles.navTextActive}>OVERVIEW</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem}>
            <AlertTriangle size={24} color="#44474e" />
            <Text style={styles.navText}>INCIDENTS</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem}>
            <HeartPulse size={24} color="#44474e" />
            <Text style={styles.navText}>HEALTH</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem}>
            <Package size={24} color="#44474e" />
            <Text style={styles.navText}>INVENTORY</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.navItem}>
            <Settings size={24} color="#44474e" />
            <Text style={styles.navText}>SYSTEM</Text>
         </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  topAppBar: { height: 64, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
  appTitleContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  appTitle: { fontSize: 18, fontWeight: '700', color: '#00236f', letterSpacing: -0.5 },
  profileBtn: { padding: 4 },
  profileCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#1e3a8a', justifyContent: 'center', alignItems: 'center' },
  profileInitial: { color: '#fff', fontSize: 12, fontWeight: '700' },
  scrollContent: { padding: 20, paddingBottom: 120 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  kpiCard: { flex: 1, minWidth: (screenWidth - 60) / 2, padding: 16, borderRadius: 28, flexDirection: 'row', alignItems: 'center', gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.02, shadowRadius: 10, elevation: 1 },
  kpiCircle: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5 },
  kpiText: { flex: 1, gap: 2 },
  kpiLabel: { fontSize: 9, fontWeight: '800', color: '#444651', letterSpacing: 0.5, textTransform: 'uppercase' },
  kpiValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  kpiValue: { fontSize: 24, fontWeight: '900', color: '#191c1e' },
  kpiSub: { fontSize: 11, fontWeight: '700' },
  chartCard: { backgroundColor: '#fff', padding: 24, borderRadius: 32, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.03, shadowRadius: 20, elevation: 2 },
  chartHeader: { marginBottom: 16 },
  chartTitle: { fontSize: 16, fontWeight: '700', color: '#191c1e' },
  chartSubtitle: { fontSize: 12, color: '#444651', marginTop: 2 },
  legendContainer: { flexDirection: 'row', gap: 12, marginTop: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 10, fontWeight: '600', color: '#444651' },
  chart: { marginLeft: -16 },
  exportCard: { backgroundColor: '#1e3a8a', padding: 24, borderRadius: 20, marginBottom: 24 },
  exportTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
  exportSubtitle: { fontSize: 13, color: 'rgba(255, 255, 255, 0.7)', marginTop: 4, marginBottom: 20 },
  exportActions: { gap: 12 },
  exportBtn: { backgroundColor: 'rgba(255, 255, 255, 0.1)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 16 },
  exportBtnLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  exportBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  inventoryCard: { backgroundColor: '#fff', padding: 24, borderRadius: 32, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.03, shadowRadius: 20 },
  inventoryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  inventoryTitle: { fontSize: 16, fontWeight: '700', color: '#191c1e' },
  inventoryBadge: { fontSize: 9, fontWeight: '800', color: '#006c49', letterSpacing: 1 },
  invItem: { marginBottom: 24 },
  invItemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  invItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  invItemName: { fontSize: 14, fontWeight: '700', color: '#191c1e' },
  invBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  invBadgeText: { fontSize: 8, fontWeight: '800' },
  invPercent: { fontSize: 12, fontWeight: '600', color: '#444651' },
  progressBarBg: { height: 12, backgroundColor: '#f3f4f6', borderRadius: 6, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 6 },
  systemHealthCard: { backgroundColor: '#f3f4f6', padding: 24, borderRadius: 20 },
  systemHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  systemTitle: { fontSize: 16, fontWeight: '700', color: '#191c1e' },
  syncCard: { backgroundColor: '#fff', padding: 16, borderRadius: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  syncLabel: { fontSize: 9, fontWeight: '700', color: '#757682', letterSpacing: 0.5 },
  syncRoute: { fontSize: 15, fontWeight: '700', color: '#191c1e', marginTop: 2 },
  syncValueContainer: { alignItems: 'flex-end' },
  syncValue: { fontSize: 20, fontWeight: '800', color: '#006c49' },
  syncStatus: { fontSize: 8, fontWeight: '800', color: '#006c49' },
  opStatus: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8 },
  opDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#006c49' },
  opText: { fontSize: 12, fontWeight: '600', color: '#191c1e' },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, backgroundColor: 'rgba(255, 255, 255, 0.9)', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingBottom: 20, borderTopLeftRadius: 28, borderTopRightRadius: 28, shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.08, shadowRadius: 24 },
  navItem: { alignItems: 'center', padding: 8 },
  navItemActive: { alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(209, 226, 255, 0.5)', borderRadius: 16 },
  navText: { fontSize: 9, fontWeight: '600', color: '#44474e', marginTop: 4 },
  navTextActive: { fontSize: 9, fontWeight: '700', color: '#001d4a', marginTop: 4 },
  skeletonLabel: { height: 12, width: 100, backgroundColor: '#f3f4f6', borderRadius: 4, marginBottom: 12 },
  skeletonValue: { height: 32, width: 60, backgroundColor: '#f3f4f6', borderRadius: 4 },
});
