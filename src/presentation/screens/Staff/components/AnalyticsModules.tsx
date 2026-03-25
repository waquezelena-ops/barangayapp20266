import React from 'react';
import { 
  View, Text, StyleSheet, Dimensions, TouchableOpacity 
} from 'react-native';
import { 
  LineChart, PieChart 
} from 'react-native-chart-kit';
import { 
  TrendingUp, Users, FileText, CreditCard, 
  Calendar, Filter, ShieldAlert, ChevronRight 
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

const chartConfig = {
  backgroundGradientFrom: "#fff",
  backgroundGradientTo: "#fff",
  color: (opacity = 1) => `rgba(30, 58, 138, ${opacity})`,
  strokeWidth: 2,
  barPercentage: 0.5,
  useShadowColorFromDataset: false,
  decimalPlaces: 0,
  labelColor: (opacity = 1) => `rgba(117, 118, 130, ${opacity})`,
};

export const MetricCards: React.FC<{ revenue: number; profiles: any[]; documents: any[] }> = ({ 
  revenue, profiles, documents 
}) => (
  <View style={styles.metricsGrid}>
    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, { backgroundColor: '#f0f9ff' }]}>
        <CreditCard size={20} color="#0369a1" />
      </View>
      <Text style={styles.metricVal}>₱{revenue.toLocaleString()}</Text>
      <Text style={styles.metricLabel}>EST. REVENUE</Text>
      <View style={styles.trendRow}>
        <TrendingUp size={12} color="#006c49" />
        <Text style={styles.trendText}>+12%</Text>
      </View>
    </View>

    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, { backgroundColor: '#f0fdf4' }]}>
        <Users size={20} color="#166534" />
      </View>
      <Text style={styles.metricVal}>{profiles.filter(p => p.status === 'verified').length}</Text>
      <Text style={styles.metricLabel}>VERIFIED RESIDENTS</Text>
      <Text style={styles.metricSub}>{((profiles.filter(p => p.status === 'verified').length / Math.max(1, profiles.length)) * 100).toFixed(0)}% of total</Text>
    </View>
    
    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, { backgroundColor: '#f5f3ff' }]}>
        <FileText size={20} color="#6d28d9" />
      </View>
      <Text style={styles.metricVal}>{documents.length}</Text>
      <Text style={styles.metricLabel}>TOTAL REQUESTS</Text>
      <Text style={styles.metricSub}>{documents.filter(d => d.status === 'pending').length} pending</Text>
    </View>
  </View>
);

export const RevenueSection: React.FC<{ revenueByType: any[] }> = ({ revenueByType }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>Revenue by Document Type</Text>
      <CreditCard size={16} color="#757682" />
    </View>
    {revenueByType.map((item, idx) => (
      <View key={idx} style={styles.revenueRow}>
        <View style={[styles.revDot, { backgroundColor: item.color }]} />
        <Text style={styles.revName}>{item.name}</Text>
        <Text style={styles.revVal}>₱{item.value.toLocaleString()}</Text>
      </View>
    ))}
  </View>
);

export const TrendsSection: React.FC<{ requestTrends: any }> = ({ requestTrends }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>Request Trends (Last 7 Days)</Text>
      <Calendar size={16} color="#757682" />
    </View>
    <LineChart
      data={requestTrends}
      width={width - 40}
      height={220}
      chartConfig={chartConfig}
      bezier
      style={styles.chart}
      withInnerLines={false}
      withVerticalLines={false}
    />
  </View>
);

export const ServiceDistribution: React.FC<{ serviceDist: any[] }> = ({ serviceDist }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>Service Distribution</Text>
      <Filter size={16} color="#757682" />
    </View>
    <PieChart
      data={serviceDist}
      width={width - 40}
      height={200}
      chartConfig={chartConfig}
      accessor={"population"}
      backgroundColor={"transparent"}
      paddingLeft={"15"}
      center={[10, 0]}
      absolute
    />
  </View>
);

export const InventoryHealth: React.FC<{ inventory: any[] }> = ({ inventory }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>Critical Inventory Levels</Text>
      <TouchableOpacity>
        <Text style={styles.seeAll}>Manage Stock</Text>
      </TouchableOpacity>
    </View>
    {inventory.filter(i => i.quantity < (i.min_stock_level || 20)).slice(0, 3).map((item) => (
      <View key={item.id} style={styles.inventoryItem}>
        <View style={[styles.statusDot, { backgroundColor: '#ba1a1a' }]} />
        <Text style={styles.inventoryName}>{item.item_name}</Text>
        <View style={styles.stockInfo}>
          <Text style={styles.stockCount}>{item.quantity}</Text>
          <Text style={styles.stockUnit}>{item.unit || 'pcs'}</Text>
        </View>
      </View>
    ))}
  </View>
);

export const ActiveEmergencies: React.FC<{ sos: any[] }> = ({ sos }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>Active Emergencies</Text>
      <ShieldAlert size={16} color="#ba1a1a" />
    </View>
    {sos.filter(s => s.status === 'active').length === 0 ? (
      <Text style={styles.emptyText}>No active emergencies. All quiet.</Text>
    ) : (
      sos.filter(s => s.status === 'active').map(alert => (
        <TouchableOpacity key={alert.id} style={styles.alertItem}>
          <View style={styles.alertIconBg}>
            <ShieldAlert size={20} color="#ba1a1a" />
          </View>
          <View style={styles.alertMeta}>
            <Text style={styles.alertUser}>{alert.profiles?.fullname || 'Resident'}</Text>
            <Text style={styles.alertLocation}>{alert.location?.latitude ? 'GPS Tracked' : (alert.location || 'Unknown Location')}</Text>
          </View>
          <ChevronRight size={18} color="#c5c5d3" />
        </TouchableOpacity>
      ))
    )}
  </View>
);

const styles = StyleSheet.create({
  metricsGrid: { flexDirection: 'row', gap: 12, marginBottom: 24, paddingHorizontal: 20 },
  metricCard: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 1 },
  metricIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  metricVal: { fontSize: 20, fontWeight: '800', color: '#191c1e' },
  metricLabel: { fontSize: 8, fontWeight: '800', color: '#757682', marginTop: 4, letterSpacing: 1 },
  metricSub: { fontSize: 10, color: '#006c49', fontWeight: '700', marginTop: 4 },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  trendText: { fontSize: 11, fontWeight: '800', color: '#006c49' },
  section: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 20, marginHorizontal: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 1 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: '#191c1e' },
  seeAll: { fontSize: 12, color: '#1e3a8a', fontWeight: '700' },
  chart: { borderRadius: 16, marginVertical: 8 },
  inventoryItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f1f3' },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  inventoryName: { flex: 1, fontSize: 14, fontWeight: '700', color: '#444651' },
  stockInfo: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  stockCount: { fontSize: 16, fontWeight: '800', color: '#ba1a1a' },
  stockUnit: { fontSize: 10, color: '#757682', fontWeight: '700' },
  alertItem: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#fff1f2', borderRadius: 16, marginBottom: 8 },
  alertIconBg: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#ffe4e6', justifyContent: 'center', alignItems: 'center' },
  alertMeta: { flex: 1, marginLeft: 12 },
  alertUser: { fontSize: 14, fontWeight: '700', color: '#191c1e' },
  alertLocation: { fontSize: 11, color: '#e11d48', fontWeight: '600' },
  emptyText: { color: '#757682', fontSize: 13, textAlign: 'center', paddingVertical: 20 },
  revenueRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f1f3' },
  revDot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  revName: { flex: 1, fontSize: 14, fontWeight: '700', color: '#444651' },
  revVal: { fontSize: 14, fontWeight: '800', color: '#1e3a8a' },
});
