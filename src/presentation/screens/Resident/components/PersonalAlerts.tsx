import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { 
  Bell, Radio, Calendar, FileText, HeartPulse, Scale, ShieldCheck, ChevronRight, BellOff 
} from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';

interface PersonalAlertsProps {
  loading: boolean;
  notifications: any[];
  fetchNotifications: () => void;
  markRead: (id: string) => void;
}

const getNotifDetails = (type: string) => {
  switch(type) {
    case 'appointment': return { icon: <Calendar size={20} color="#1890ff" />, bg: '#e6f7ff' };
    case 'document': return { icon: <FileText size={20} color="#722ed1" />, bg: '#f9f0ff' };
    case 'health': return { icon: <HeartPulse size={20} color="#eb2f96" />, bg: '#fff0f6' };
    case 'lupon': return { icon: <Scale size={20} color="#fa8c16" />, bg: '#fff7e6' };
    case 'verification': return { icon: <ShieldCheck size={20} color="#52c41a" />, bg: '#f6ffed' };
    default: return { icon: <Bell size={20} color="#8c8c8c" />, bg: '#f5f5f5' };
  }
};

export const PersonalAlerts: React.FC<PersonalAlertsProps> = ({
  loading, notifications, fetchNotifications, markRead
}) => {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Recent Updates</Text>
          <Text style={styles.sectionSub}>STAY INFORMED ON YOUR REQUESTS</Text>
        </View>
        <TouchableOpacity style={styles.refreshBtn} onPress={fetchNotifications}>
          <Radio size={16} color="#001d4a" />
        </TouchableOpacity>
      </View>
      
      {loading ? (
         <View style={styles.loadingBox}>
           <ActivityIndicator size="large" color="#001d4a" />
         </View>
      ) : notifications.length === 0 ? (
        <Animatable.View animation="fadeIn" style={styles.emptyState}>
          <View style={styles.emptyIconBox}>
            <BellOff size={48} color="#c5c5d3" />
          </View>
          <Text style={styles.emptyText}>You're all caught up!</Text>
          <Text style={styles.emptySub}>New notifications will appear here.</Text>
        </Animatable.View>
      ) : (
        <View style={styles.feedList}>
          {notifications.map((notif, index) => {
            const details = getNotifDetails(notif.type);
            return (
              <Animatable.View 
                key={notif.id}
                animation="fadeInUp"
                duration={400}
                delay={index * 100}
              >
                <TouchableOpacity 
                  style={[styles.notifCard, !notif.is_read && styles.unreadCard]} 
                  onPress={() => markRead(notif.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.notifIconBox, { backgroundColor: details.bg }]}>
                    {details.icon}
                  </View>
                  
                  <View style={styles.notifMain}>
                    <View style={styles.notifHeader}>
                      <Text style={[styles.notifTitle, !notif.is_read && styles.unreadTitle]} numberOfLines={1}>
                        {notif.title}
                      </Text>
                      <Text style={styles.notifTime}>
                        {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </View>
                    
                    <View style={styles.bodyRow}>
                      <Text style={styles.notifBody} numberOfLines={2}>
                        {notif.content}
                      </Text>
                      {!notif.is_read && <View style={styles.unreadDot} />}
                    </View>
                  </View>
                  
                  <ChevronRight size={16} color="#edf2f7" />
                </TouchableOpacity>
              </Animatable.View>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  section: { flex: 1 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  sectionTitle: { fontSize: 20, fontWeight: '900', color: '#001d4a', letterSpacing: -0.5 },
  sectionSub: { fontSize: 9, fontWeight: '900', color: '#94a3b8', letterSpacing: 1.5, marginTop: 2 },
  refreshBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f0f3ff', justifyContent: 'center', alignItems: 'center' },
  feedList: { gap: 12 },
  loadingBox: { height: 200, justifyContent: 'center', alignItems: 'center' },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60, gap: 8 },
  emptyIconBox: { width: 80, height: 80, borderRadius: 30, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  emptyText: { color: '#1e293b', fontWeight: '800', fontSize: 16 },
  emptySub: { color: '#94a3b8', fontSize: 13, fontWeight: '500' },
  notifCard: { 
    backgroundColor: '#fff', 
    borderRadius: 24, 
    padding: 16, 
    flexDirection: 'row', 
    gap: 14, 
    alignItems: 'center', 
    shadowColor: '#00236f', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 10, 
    elevation: 2,
    borderWidth: 1,
    borderColor: 'transparent'
  },
  unreadCard: { 
    backgroundColor: '#fff', 
    borderColor: '#e0e7ff',
    borderWidth: 1,
    shadowOpacity: 0.1,
    shadowRadius: 15
  },
  notifIconBox: { 
    width: 48, 
    height: 48, 
    borderRadius: 16, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  notifMain: { flex: 1 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  notifTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b', flex: 1, marginRight: 10 },
  unreadTitle: { color: '#001d4a', fontWeight: '900' },
  notifTime: { fontSize: 10, color: '#94a3b8', fontWeight: '700' },
  bodyRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  notifBody: { fontSize: 13, color: '#64748b', lineHeight: 18, flex: 1 },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#00236f', marginLeft: 10, marginTop: 4, borderWidth: 2, borderColor: '#fff' }
});
