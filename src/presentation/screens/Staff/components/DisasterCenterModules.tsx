import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { 
  MapPin, Package, Warehouse, History, ChevronRight 
} from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';

const { width } = Dimensions.get('window');

export const DisasterStatsHeader: React.FC<{ stats: any }> = ({ stats }) => (
  <View style={styles.headerStats}>
    <BlurView intensity={60} style={StyleSheet.absoluteFill} tint="light" />
    <View style={styles.statBox}>
      <Text style={styles.statVal}>{stats.totalOcc}</Text>
      <Text style={styles.statLabel}>EVACUEES</Text>
    </View>
    <View style={styles.statDivider} />
    <View style={styles.statBox}>
      <Text style={styles.statVal}>{stats.openCenters}</Text>
      <Text style={styles.statLabel}>OPEN CENTERS</Text>
    </View>
    <View style={styles.statDivider} />
    <View style={styles.statBox}>
      <Text style={styles.statVal}>{stats.activeEvents}</Text>
      <Text style={styles.statLabel}>LIVE RELIEF</Text>
    </View>
  </View>
);

export const CenterList: React.FC<{ centers: any[]; onUpdateOccupancy: (id: string, current: number, delta: number) => void }> = ({ 
  centers, onUpdateOccupancy 
}) => (
  <Animatable.View animation="fadeInUp" duration={400}>
    {centers.map(center => {
      const perc = (center.current_occupancy / center.capacity) * 100;
      return (
        <View key={center.id} style={styles.centerCard}>
          <View style={styles.cardTop}>
            <View style={styles.centerMeta}>
              <Text style={styles.centerName}>{center.name}</Text>
              <Text style={styles.centerLoc}><MapPin size={10} /> {center.location_address}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: center.status === 'open' ? '#e6f4ea' : '#fce8e6' }]}>
              <Text style={[styles.statusText, { color: center.status === 'open' ? '#1e8e3e' : '#d93025' }]}>
                {center.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressLabel}>Occupancy</Text>
              <Text style={styles.progressVal}>{center.current_occupancy} / {center.capacity}</Text>
            </View>
            <View style={styles.progressBarBg}>
              <Animatable.View 
                style={[styles.progressBarFill, { width: `${Math.min(100, perc)}%`, backgroundColor: perc > 90 ? '#ba1a1a' : perc > 70 ? '#f57c00' : '#006c49' }]} 
                animation="slideInLeft"
              />
            </View>
          </View>

          <View style={styles.resourceRow}>
             {Object.entries(center.resources || {}).map(([res, val]: [any, any]) => (
               <View key={res} style={styles.resItem}>
                  <Text style={styles.resLabel}>{res.toUpperCase()}</Text>
                  <Text style={[styles.resVal, { color: val === 'Optimal' ? '#1e8e3e' : '#d93025' }]}>{val}</Text>
               </View>
             ))}
          </View>

          <View style={styles.cardActions}>
            <TouchableOpacity 
              style={styles.adjustBtn} 
              onPress={() => onUpdateOccupancy(center.id, center.current_occupancy, -1)}
            >
              <Text style={styles.adjustBtnText}>- 1</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.adjustBtn, styles.adjustBtnIncrease]}
              onPress={() => onUpdateOccupancy(center.id, center.current_occupancy, 1)}
            >
              <Text style={[styles.adjustBtnText, { color: '#fff' }]}>+ 1</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    })}
  </Animatable.View>
);

export const ReliefEventList: React.FC<{ events: any[] }> = ({ events }) => (
  <Animatable.View animation="fadeInUp" duration={400}>
    {events.map(ev => (
      <TouchableOpacity key={ev.id} style={styles.eventCard}>
        <View style={styles.eventLeft}>
          <View style={styles.eventIcon}>
            <Package size={20} color="#00236f" />
          </View>
          <View>
            <Text style={styles.eventName}>{ev.event_name}</Text>
            <Text style={styles.eventDate}>{new Date(ev.date).toLocaleDateString()}</Text>
          </View>
        </View>
        <View style={styles.eventRight}>
          <View style={[styles.statusBadge, { backgroundColor: ev.status === 'ongoing' ? '#e8f0fe' : '#f1f3f4' }]}>
            <Text style={[styles.statusText, { color: ev.status === 'ongoing' ? '#1967d2' : '#5f6368' }]}>
              {ev.status.toUpperCase()}
            </Text>
          </View>
          <ChevronRight size={18} color="#c5c5d3" />
        </View>
      </TouchableOpacity>
    ))}

    {events.length === 0 && (
      <View style={styles.emptyState}>
        <History size={40} color="#c5c5d3" />
        <Text style={styles.emptyText}>No relief events scheduled.</Text>
      </View>
    )}
  </Animatable.View>
);

const styles = StyleSheet.create({
  headerStats: { 
    flexDirection: 'row', 
    backgroundColor: 'rgba(255,255,255,0.6)', 
    padding: 20, 
    margin: 16, 
    borderRadius: 24, 
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 15, 
    elevation: 3,
    overflow: 'hidden'
  },
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 24, fontWeight: '900', color: '#00236f', letterSpacing: -1 },
  statLabel: { fontSize: 9, fontWeight: '800', color: '#757682', marginTop: 4, letterSpacing: 0.5 },
  statDivider: { width: 1, height: '80%', backgroundColor: '#f0f1f3', alignSelf: 'center' },
  centerCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  centerMeta: { flex: 1 },
  centerName: { fontSize: 18, fontWeight: '800', color: '#191c1e', marginBottom: 4 },
  centerLoc: { fontSize: 12, color: '#757682', fontWeight: '500' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '800' },
  progressContainer: { marginBottom: 16 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  progressLabel: { fontSize: 12, fontWeight: '700', color: '#444651' },
  progressVal: { fontSize: 12, fontWeight: '800', color: '#191c1e' },
  progressBarBg: { height: 8, backgroundColor: '#f3f4f6', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  resourceRow: { flexDirection: 'row', gap: 12, marginBottom: 20, backgroundColor: '#f8f9fb', padding: 12, borderRadius: 16 },
  resItem: { flex: 1 },
  resLabel: { fontSize: 8, fontWeight: '800', color: '#757682', marginBottom: 4 },
  resVal: { fontSize: 11, fontWeight: '700' },
  cardActions: { flexDirection: 'row', gap: 12 },
  adjustBtn: { flex: 1, height: 44, borderRadius: 12, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  adjustBtnIncrease: { backgroundColor: '#00236f' },
  adjustBtnText: { fontSize: 14, fontWeight: '800', color: '#444651' },
  eventCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eventLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  eventIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#e8f0fe', justifyContent: 'center', alignItems: 'center' },
  eventName: { fontSize: 15, fontWeight: '700', color: '#191c1e' },
  eventDate: { fontSize: 12, color: '#757682', marginTop: 2 },
  eventRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  emptyState: { padding: 40, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: '#757682', fontSize: 14, marginTop: 12, textAlign: 'center' },
});
