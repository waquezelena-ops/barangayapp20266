import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';

// Hook & Modules
import { useEmergencyDispatch } from '../hooks/useEmergencyDispatch';
import { 
  EmergencyHeader, 
  ActiveSOSBanner, 
  IncidentDetailCard, 
  ResponseModules, 
  IncidentHistoryFeed 
} from '../components/EmergencyDispatchModules';

export default function EmergencyDispatch({ onBack }: { onBack?: () => void }) {
  const {
    loading,
    alerts,
    selectedAlert,
    setSelectedAlert,
    incidentLogs,
    activeResponders,
    handleDispatch,
    handleDispatchTeam,
    handleResolve
  } = useEmergencyDispatch();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ba1a1a" />
      </View>
    );
  }

  const activeAlert = alerts.find(a => a.status === 'active' || a.status === 'dispatched' || a.status === 'acknowledged');
  const resolvedAlerts = alerts.filter(a => a.status === 'resolved');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <EmergencyHeader />

      <Animatable.View animation="fadeIn" duration={800} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Critical Alert Banner */}
          {activeAlert && (
            <ActiveSOSBanner 
              activeAlert={activeAlert} 
              setSelectedAlert={setSelectedAlert} 
            />
          )}

          {/* Selected Incident View */}
          {selectedAlert && (
            <IncidentDetailCard 
              selectedAlert={selectedAlert}
              incidentLogs={incidentLogs}
              handleDispatch={handleDispatch}
              handleDispatchTeam={handleDispatchTeam}
              handleResolve={handleResolve}
            />
          )}

          {/* Secondary Modules (Responders & Telemetry) */}
          <ResponseModules activeResponders={activeResponders} />

          {/* Recent Alerts Feed */}
          <IncidentHistoryFeed resolvedAlerts={resolvedAlerts} />
        </ScrollView>
      </Animatable.View>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <TouchableOpacity style={styles.bottomBtn} onPress={onBack}>
          <Text style={styles.bottomBtnText}>CLOSE COMMAND CENTER</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 20, paddingBottom: 100 },
  bottomBar: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    padding: 20, 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderTopWidth: 1, 
    borderTopColor: 'rgba(0,0,0,0.05)',
    height: 96,
    justifyContent: 'center'
  },
  bottomBtn: { height: 56, backgroundColor: '#f3f4f6', borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  bottomBtnText: { fontSize: 13, fontWeight: '800', color: '#191c1e', letterSpacing: 0.5 },
});
