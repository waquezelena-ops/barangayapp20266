import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Animated } from 'react-native';
import { AlertCircle, MapPin } from 'lucide-react-native';
import { supabase } from '@core/services/supabase';

export default function SOSFeed({ onBack, hideHeader = false }: { onBack: () => void; hideHeader?: boolean }) {
  const [alerts, setAlerts] = useState<any[]>([]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 10, useNativeDriver: true }),
    ]).start();
    supabase
      .from('sos_alerts')
      .select('*, profiles(fullname)')
      .order('timestamp', { ascending: false })
      .then(({ data }) => {
        const formatted = (data || []).map(a => ({
          ...a,
          user: (a as any).profiles?.fullname || 'Anonymous Resident',
          time: new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
        setAlerts(formatted);
      });
  }, []);
  const renderItem = ({ item }: any) => (
    <View style={[styles.alertCard, item.status === 'resolved' && styles.resolvedCard]}>
      <View style={[styles.typeBadge, { backgroundColor: item.status === 'active' ? '#FF3B30' : '#4CAF50' }]}>
        <AlertCircle color="#fff" size={16} />
        <Text style={styles.typeText}>{item.type}</Text>
      </View>
      
      <View style={styles.alertHeader}>
        <Text style={styles.alertUser}>{item.user}</Text>
        <Text style={styles.alertTime}>{item.time}</Text>
      </View>
      
      <View style={styles.alertLocation}>
        <MapPin size={16} color="#666" />
        <Text style={styles.locationText}>{item.location}</Text>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.statusLabel, { color: item.status === 'active' ? '#FF3B30' : '#4CAF50' }]}>
          {item.status.toUpperCase()}
        </Text>
        {item.status === 'active' && (
          <TouchableOpacity style={styles.respondBtn}>
            <Text style={styles.respondText}>Respond</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <FlatList
        data={alerts}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          !hideHeader ? (
            <View style={styles.listHeader}>
              <Text style={styles.title}>SOS Response Feed</Text>
              <Text style={styles.subtitle}>Real-time emergency alerts from residents</Text>
            </View>
          ) : null
        }
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  listHeader: { paddingTop: 20, paddingBottom: 8, paddingHorizontal: 4 },
  title: { fontSize: 22, fontWeight: '900', color: '#ba1a1a', letterSpacing: -0.5 },
  subtitle: { color: '#757682', fontSize: 13, marginTop: 4, fontWeight: '600' },
  list: { padding: 20 },
  alertCard: { 
    backgroundColor: '#fff', 
    borderRadius: 24, 
    padding: 20, 
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f3f4f6'
  },
  resolvedCard: { opacity: 0.8 },
  typeBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    alignSelf: 'flex-start',
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 100, 
    marginBottom: 16,
    gap: 6
  },
  typeText: { color: '#fff', fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
  alertHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  alertUser: { fontSize: 17, fontWeight: '800', color: '#191c1e' },
  alertTime: { fontSize: 12, color: '#757682', fontWeight: '700' },
  alertLocation: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 8 },
  locationText: { color: '#444651', fontSize: 14, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f3f4f6', paddingTop: 16 },
  statusLabel: { fontWeight: '900', fontSize: 11, letterSpacing: 1 },
  respondBtn: { backgroundColor: '#ba1a1a', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  respondText: { color: '#fff', fontWeight: '800', fontSize: 13 },
});
