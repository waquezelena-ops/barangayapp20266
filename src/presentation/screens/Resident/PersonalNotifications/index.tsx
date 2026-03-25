import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated 
} from 'react-native';
import { ChevronLeft, Bell, BellOff, CheckCircle2 } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';
import { PersonalAlerts } from '../components/PersonalAlerts';
import { NotificationService } from '@core/services/NotificationService';

interface PersonalNotificationsProps {
  onBack: () => void;
  profile: any;
  notifications: any[];
  onRefresh: () => void;
  setNotifications: (notifs: any[]) => void;
}

export default function PersonalNotifications({ 
  onBack, profile, notifications, onRefresh, setNotifications 
}: PersonalNotificationsProps) {
  
  const markAllRead = async () => {
    if (!profile?.id) return;
    await NotificationService.markAllAsRead(profile.id, 'resident');
    setNotifications(notifications.map(n => ({ ...n, is_read: true })));
  };

  const markRead = async (id: string) => {
    await NotificationService.markAsRead(id);
    setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <ChevronLeft size={24} color="#001d4a" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Notifications</Text>
          <Text style={styles.headerSub}>PERSONAL & TRANSACTIONAL ALERTS</Text>
        </View>
        <TouchableOpacity style={styles.markReadBtn} onPress={markAllRead}>
          <CheckCircle2 size={20} color="#006c49" />
        </TouchableOpacity>
      </View>

      <Animatable.View animation="fadeIn" duration={800} style={{ flex: 1 }}>
        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.scrollContent}
        >
          <PersonalAlerts 
            loading={false} 
            notifications={notifications} 
            fetchNotifications={onRefresh} 
            markRead={markRead} 
          />
          
          {notifications.length > 0 && (
            <Text style={styles.footerNote}>
              END OF RECENT NOTIFICATIONS
            </Text>
          )}
        </ScrollView>
      </Animatable.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  header: { 
    height: 80, 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    gap: 12
  },
  backBtn: { 
    width: 40, 
    height: 40, 
    borderRadius: 14, 
    backgroundColor: '#fff', 
    justifyContent: 'center', 
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8
  },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#001d4a' },
  headerSub: { fontSize: 9, fontWeight: '900', color: '#757682', letterSpacing: 1 },
  markReadBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e6fcf5',
    justifyContent: 'center',
    alignItems: 'center'
  },
  scrollContent: { padding: 20, paddingBottom: 100 },
  footerNote: {
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '800',
    color: '#c5c5d3',
    letterSpacing: 2,
    marginTop: 40,
    marginBottom: 20
  }
});
