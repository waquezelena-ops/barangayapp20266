import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { 
  AlertTriangle, Activity, ShieldAlert, Radio, HelpCircle 
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

const SOSIcon = ({ size, color }: { size: number; color: string }) => <HelpCircle size={size} color={color} />;

const sosCats = [
  { id: 'Medical', title: 'Medical', icon: Activity, color: '#00714d', bg: '#e6fcf5' },
  { id: 'Fire', title: 'Fire', icon: AlertTriangle, color: '#ba1a1a', bg: '#ffdad6' },
  { id: 'Crime', title: 'Crime', icon: SOSIcon, color: '#191c1e', bg: '#f3f4f6' },
  { id: 'Disaster', title: 'Disaster', icon: ShieldAlert, color: '#d46b08', bg: '#fff7e6' },
];

interface AlertsFeedProps {
  alerts: any[];
  handleSOS: (cat: any) => void;
  submitting: boolean;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
}

export const AlertsFeed: React.FC<AlertsFeedProps> = ({
  alerts, handleSOS, submitting, fadeAnim, slideAnim
}) => {
  return (
    <>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency SOS</Text>
        <Text style={styles.sectionSub}>Tap to dispatch immediate assistance to your registered address.</Text>
        <View style={styles.sosGrid}>
          {sosCats.map((cat, i) => (
            <Animated.View key={cat.id} style={{ opacity: fadeAnim, transform: [{ translateY: Animated.multiply(slideAnim, new Animated.Value((i + 1) * 0.5)) }] }}>
              <TouchableOpacity
                style={[styles.sosBtn, { borderColor: cat.color + '44' }]}
                onPress={() => handleSOS(cat)}
                disabled={submitting}
                activeOpacity={0.82}
              >
                <View style={[styles.sosIconBox, { backgroundColor: cat.bg }]}>
                  <cat.icon size={28} color={cat.color} />
                </View>
                <Text style={[styles.sosLabel, { color: cat.color }]}>{cat.title}</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </View>

      <View style={[styles.section, { marginTop: 32 }]}>
        <Text style={styles.sectionTitle}>Community News Feed</Text>
        <View style={styles.feedList}>
          {alerts.length === 0 ? (
            <View style={styles.emptyState}>
              <Radio size={40} color="#c5c5d3" />
              <Text style={styles.emptyText}>No active alerts at this time.</Text>
            </View>
          ) : (
            alerts.map((alert) => (
              <View key={alert.id} style={styles.alertCard}>
                <View style={[styles.severityLine, { backgroundColor: alert.severity === 'critical' ? '#ba1a1a' : alert.severity === 'warning' ? '#d46b08' : '#001d4a' }]} />
                <View style={styles.alertContent}>
                  <View style={styles.alertHeader}>
                    <Text style={styles.alertTitle}>{alert.title}</Text>
                    <Text style={styles.alertTime}>{new Date(alert.created_at).toLocaleDateString()}</Text>
                  </View>
                  <Text style={styles.alertBody}>{alert.content}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: '#001d4a', letterSpacing: 0.5 },
  sectionSub: { fontSize: 13, color: '#757682', marginBottom: 20, fontWeight: '500' },
  sosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  sosBtn: { width: (width - 40 - 12) / 2, backgroundColor: '#fff', borderRadius: 20, padding: 16, alignItems: 'center', borderWidth: 1.5, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 },
  sosIconBox: { width: 56, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  sosLabel: { fontSize: 14, fontWeight: '800' },
  feedList: { gap: 12 },
  alertCard: { backgroundColor: '#fff', borderRadius: 20, flexDirection: 'row', overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 1 },
  severityLine: { width: 6 },
  alertContent: { flex: 1, padding: 16 },
  alertHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  alertTitle: { fontSize: 15, fontWeight: '800', color: '#191c1e' },
  alertTime: { fontSize: 11, color: '#757682', fontWeight: '700' },
  alertBody: { fontSize: 13, color: '#444651', lineHeight: 18 },
  emptyState: { alignItems: 'center', marginTop: 40, gap: 12 },
  emptyText: { color: '#c5c5d3', fontWeight: '700', fontSize: 13 },
});
