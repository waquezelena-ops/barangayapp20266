import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';
import { useAuth } from '@core/context/AuthContext';
import { AlertsFeed } from '../components/AlertsFeed';
import { PersonalAlerts } from '../components/PersonalAlerts';
import { useCommunityAlerts } from '../hooks/useCommunityAlerts';

export default function CommunityAlerts({ onBack, alerts, hideHeader = false }: { onBack: () => void; alerts: any[]; hideHeader?: boolean }) {
  const { profile } = useAuth();
  const {
    activeTab, setActiveTab, personalNotifs, loadingNotifs, submitting, fadeAnim, slideAnim,
    fetchNotifications, handleSOS, markRead
  } = useCommunityAlerts(profile, alerts);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      {!hideHeader && (
        <View style={styles.subViewHeader}>
          <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
          <TouchableOpacity style={styles.subViewBack} onPress={onBack}>
            <ChevronLeft size={22} color="#001d4a" />
          </TouchableOpacity>
          <Text style={styles.subViewTitle}>Community Alerts</Text>
        </View>
      )}
      <View style={styles.header}>
        <View style={styles.tabSwitcher}>
          <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'feed' && styles.activeTabBtn]} 
            onPress={() => setActiveTab('feed')}
          >
            <Text style={[styles.tabText, activeTab === 'feed' && styles.activeTabText]}>Community News</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'personal' && styles.activeTabBtn]} 
            onPress={() => setActiveTab('personal')}
          >
            <Text style={[styles.tabText, activeTab === 'personal' && styles.activeTabText]}>Personal Alerts</Text>
            {personalNotifs.some(n => !n.is_read) && <View style={styles.notifDot} />}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {activeTab === 'feed' ? (
          <AlertsFeed 
            alerts={alerts} handleSOS={handleSOS} submitting={submitting} 
            fadeAnim={fadeAnim} slideAnim={slideAnim} 
          />
        ) : (
          <PersonalAlerts 
            loading={loadingNotifs} notifications={personalNotifs} 
            fetchNotifications={fetchNotifications} markRead={markRead} 
          />
        )}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  subViewHeader: { height: 72, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.7)', borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)', paddingHorizontal: 20 },
  subViewBack: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginRight: 12, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  subViewTitle: { fontSize: 20, fontWeight: '900', color: '#001d4a', letterSpacing: -0.5 },
  header: { padding: 20, paddingTop: 10 },
  tabSwitcher: { flexDirection: 'row', backgroundColor: '#f3f4f6', borderRadius: 14, padding: 4 },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  activeTabBtn: { backgroundColor: '#fff', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  tabText: { fontSize: 13, fontWeight: '700', color: '#757682' },
  activeTabText: { color: '#001d4a' },
  notifDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#ba1a1a', position: 'absolute', top: 10, right: 10 },
  content: { padding: 20, paddingBottom: 100 },
});
