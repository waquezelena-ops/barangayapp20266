import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';
import { DisasterStatus, EvacuationMap, ReliefAllocations } from '../components/DisasterModules';
import { useDisasterPortal } from '../hooks/useDisasterPortal';

interface DisasterPortalProps {
  residentid: string;
  onBack?: () => void;
}

export default function DisasterPortal({ residentid, onBack }: DisasterPortalProps) {
  const { loading, centers, allocations, isSafe, reportSafeStatus } = useDisasterPortal(residentid);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ba1a1a" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.subViewHeader}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        {onBack && (
          <TouchableOpacity style={styles.subViewBack} onPress={onBack}>
            <ChevronLeft size={22} color="#001d4a" />
          </TouchableOpacity>
        )}
        <Text style={styles.subViewTitle}>Disaster Portal</Text>
      </View>

      <Animatable.View animation="fadeIn" duration={800} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <DisasterStatus isSafe={isSafe} reportSafeStatus={reportSafeStatus} />
          <EvacuationMap centers={centers} />
          <ReliefAllocations allocations={allocations} />
        </ScrollView>
      </Animatable.View>

      {onBack && (
        <TouchableOpacity style={styles.closeBtn} onPress={onBack}>
          <Text style={styles.closeBtnText}>RETURN TO DASHBOARD</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  subViewHeader: { height: 72, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.7)', borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)', paddingHorizontal: 20 },
  subViewBack: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginRight: 12, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  subViewTitle: { fontSize: 20, fontWeight: '900', color: '#001d4a', letterSpacing: -0.5 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 20, paddingBottom: 100 },
  closeBtn: { position: 'absolute', bottom: 20, left: 20, right: 20, height: 56, backgroundColor: '#001d4a', borderRadius: 16, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 6 },
  closeBtnText: { fontSize: 13, fontWeight: '800', color: '#fff', letterSpacing: 1 },
});
