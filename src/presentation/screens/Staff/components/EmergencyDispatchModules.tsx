import React from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  ActivityIndicator, Vibration
} from 'react-native';
import { BlurView } from 'expo-blur';
import { WebView } from 'react-native-webview';
import { 
  ShieldAlert, MapPin, Phone, HeartPulse, Ambulance, 
  Clock, Zap, Users, ChevronRight, CheckCircle as CheckCircle2
} from 'lucide-react-native';

// ── Header Component ────────────────────────────────────────────────────

export const EmergencyHeader: React.FC = () => (
  <View style={styles.header}>
    <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
    <View style={styles.headerTitleRow}>
      <ShieldAlert size={24} color="#ba1a1a" />
      <Text style={styles.headerTitle}>Emergency Command</Text>
    </View>
    <View style={styles.statusBadge}>
      <View style={styles.statusDot} />
      <Text style={styles.statusText}>LIVE SYNC</Text>
    </View>
  </View>
);

// ── Active SOS Banner ───────────────────────────────────────────────────

export const ActiveSOSBanner: React.FC<{ activeAlert: any; setSelectedAlert: (a: any) => void }> = ({ 
  activeAlert, setSelectedAlert 
}) => (
  <TouchableOpacity 
    style={[styles.banner, activeAlert.status === 'active' ? styles.bannerActive : styles.bannerDispatched]}
    onPress={() => setSelectedAlert(activeAlert)}
  >
    <BlurView intensity={30} style={StyleSheet.absoluteFill} tint="light" />
    <View style={styles.bannerLeft}>
      <View style={styles.pulseContainer}>
        <View style={styles.pulseDot} />
      </View>
      <View>
        <Text style={styles.bannerTitle}>ACTIVE {activeAlert.category?.toUpperCase() || 'GENERAL'} SOS</Text>
        <Text style={styles.bannerSubtitle}>
          {activeAlert.status === 'active' ? 'Response Required' : 'Acknowledged'}
        </Text>
      </View>
    </View>
    <View style={styles.timerContainer}>
      <Clock size={14} color="#fff" />
      <Text style={styles.timerText}>{new Date(activeAlert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
    </View>
  </TouchableOpacity>
);

// ── Incident detail card with Map ───────────────────────────────────────

export const IncidentDetailCard: React.FC<{ 
  selectedAlert: any; 
  incidentLogs: any[]; 
  handleDispatch: (id: string) => void; 
  handleDispatchTeam: (id: string) => void; 
  handleResolve: (id: string) => void; 
}> = ({ 
  selectedAlert, incidentLogs, handleDispatch, handleDispatchTeam, handleResolve 
}) => {
  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { margin: 0; }
        #map { height: 100vh; width: 100vw; }
        .pulse-icon {
          width: 20px; height: 20px; border-radius: 50%;
          background: #ba1a1a; box-shadow: 0 0 0 rgba(186,26,26, 0.4);
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(186,26,26, 0.7); } 70% { box-shadow: 0 0 0 15px rgba(186,26,26, 0); } 100% { box-shadow: 0 0 0 0 rgba(186,26,26, 0); } }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        const lat = ${selectedAlert.location?.latitude || 14.4791};
        const lng = ${selectedAlert.location?.longitude || 121.0198};
        const map = L.map('map').setView([lat, lng], 16);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '© OpenStreetMap'
        }).addTo(map);
        
        const markerIcon = L.divIcon({ className: 'pulse-icon' });
        L.marker([lat, lng], { icon: markerIcon }).addTo(map)
          .bindPopup('🚨 <b>DISTRESS SIGNAL</b><br/>Resident: ${selectedAlert.profiles?.fullName || "Resident"}')
          .openPopup();
      </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.mainCard}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.incidentId}>CASE #{selectedAlert.id.substring(0, 8).toUpperCase()}</Text>
          <Text style={styles.residentName}>{selectedAlert.profiles?.fullName || 'Unknown Resident'}</Text>
          <Text style={styles.locationText}>
            <MapPin size={14} color="#444651" /> {selectedAlert.location_address || 'Home Address'}
          </Text>
        </View>
        <View style={[styles.priorityBadge, { backgroundColor: '#ba1a1a' }]}>
          <Text style={styles.priorityText}>{selectedAlert.category?.toUpperCase() || 'GENERAL'}</Text>
        </View>
      </View>

      <View style={styles.mapContainer}>
        <WebView
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          style={{ flex: 1 }}
        />
        <View style={styles.mapOverlay}>
           <View style={styles.coordBox}>
              <Text style={styles.coordLabel}>COORDINATES</Text>
              <Text style={styles.coordVal}>
                {selectedAlert.location?.latitude.toFixed(4)}° N, {selectedAlert.location?.longitude.toFixed(4)}° E
              </Text>
           </View>
        </View>
      </View>

      <View style={styles.timelineBox}>
         <Text style={styles.timelineHeader}>OPERATIONAL LOG</Text>
         <View style={styles.timelineList}>
            {incidentLogs.length > 0 ? incidentLogs.map((log, idx) => (
              <View key={log.id} style={styles.timelineItem}>
                 <View style={styles.timelineLeft}>
                    <View style={[styles.timelineDotSmall, { backgroundColor: idx === incidentLogs.length - 1 ? '#ba1a1a' : '#006c49' }]} />
                    {idx !== incidentLogs.length - 1 && <View style={styles.timelineBridge} />}
                 </View>
                 <View style={styles.timelineRight}>
                    <Text style={styles.logAction}>{log.action.toUpperCase()}</Text>
                    <Text style={styles.logNotes}>{log.notes}</Text>
                    <Text style={styles.logTimestamp}>{new Date(log.created_at).toLocaleTimeString()}</Text>
                 </View>
              </View>
            )) : (
              <Text style={styles.emptyLog}>Waiting for telemetry updates...</Text>
            )}
         </View>
      </View>

      <View style={styles.actionGrid}>
        {selectedAlert.status === 'active' ? (
          <TouchableOpacity 
            style={[styles.actionBtn, styles.dispatchBtn]}
            onPress={() => handleDispatch(selectedAlert.id)}
          >
            <ShieldAlert size={20} color="#fff" />
            <Text style={styles.dispatchBtnText}>ACKNOWLEDGE</Text>
          </TouchableOpacity>
        ) : selectedAlert.status === 'acknowledged' || selectedAlert.status === 'active' ? (
          <TouchableOpacity 
             style={[styles.actionBtn, styles.dispatchBtn, { backgroundColor: '#ba1a1a' }]}
             onPress={() => handleDispatchTeam(selectedAlert.id)}
          >
             <Ambulance size={20} color="#fff" />
             <Text style={styles.dispatchBtnText}>DISPATCH RAPID TEAM</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.actionBtn, styles.resolveBtn]}
            onPress={() => handleResolve(selectedAlert.id)}
          >
            <CheckCircle2 size={20} color="#fff" />
            <Text style={styles.dispatchBtnText}>CLOSE CASE</Text>
          </TouchableOpacity>
        )}
        
        <View style={styles.secondaryActions}>
          <TouchableOpacity style={styles.iconBtn}>
            <Phone size={20} color="#00236f" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <HeartPulse size={20} color="#ba1a1a" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// ── Supplemental Modules ───────────────────────────────────────────────

export const ResponseModules: React.FC<{ activeResponders: any[] }> = ({ activeResponders }) => (
  <View style={styles.moduleGrid}>
      <View style={styles.moduleCard}>
         <View style={styles.moduleHeader}>
            <Users size={18} color="#006c49" />
            <Text style={styles.moduleTitle}>Active Responders</Text>
         </View>
         <View style={styles.responderList}>
            {activeResponders.map(res => (
              <View key={res.id} style={styles.responderRow}>
                 <View style={styles.responderInfo}>
                    <Text style={styles.responderName}>{res.name}</Text>
                    <Text style={styles.responderStatus}>{res.status} • {res.distance}</Text>
                 </View>
                 <View style={styles.activePulse} />
              </View>
            ))}
         </View>
      </View>

      <View style={styles.moduleCard}>
         <View style={styles.moduleHeader}>
            <Zap size={18} color="#00236f" />
            <Text style={styles.moduleTitle}>System Telemetry</Text>
         </View>
         <View style={styles.telemetryGrid}>
            <View style={styles.telItem}>
               <Text style={styles.telVal}>100%</Text>
               <Text style={styles.telLabel}>Uptime</Text>
            </View>
            <View style={styles.telItem}>
               <Text style={styles.telVal}>12ms</Text>
               <Text style={styles.telLabel}>Latency</Text>
            </View>
         </View>
      </View>
   </View>
);

export const IncidentHistoryFeed: React.FC<{ resolvedAlerts: any[] }> = ({ resolvedAlerts }) => (
  <>
    <Text style={styles.sectionTitle}>Recent Logs</Text>
    {resolvedAlerts.map(alert => (
      <View key={alert.id} style={styles.logCard}>
        <View style={styles.logLeft}>
          <View style={styles.logIcon}>
            <CheckCircle2 size={16} color="#006c49" />
          </View>
          <View>
            <Text style={styles.logTitle}>{alert.profiles?.fullName || 'Resident'}</Text>
            <Text style={styles.logTime}>{new Date(alert.created_at).toLocaleTimeString()}</Text>
          </View>
        </View>
        <ChevronRight size={18} color="#c5c5d3" />
      </View>
    ))}
  </>
);

const styles = StyleSheet.create({
  header: { 
    height: 60, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(0,0,0,0.05)',
    overflow: 'hidden'
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#00236f', letterSpacing: -0.5 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#6cf8bb22', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#006c49' },
  statusText: { fontSize: 9, fontWeight: '800', color: '#006c49', letterSpacing: 0.5 },
  banner: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 20, 
    marginBottom: 20, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 10, 
    elevation: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)'
  },
  bannerActive: { backgroundColor: '#ba1a1a' },
  bannerDispatched: { backgroundColor: '#006c49' },
  bannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pulseContainer: { width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
  bannerTitle: { color: '#fff', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  bannerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '600' },
  timerContainer: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  timerText: { color: '#fff', fontSize: 12, fontWeight: '700', fontFamily: 'monospace' },
  mainCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2, marginBottom: 20 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  incidentId: { fontSize: 10, fontWeight: '800', color: '#757682', letterSpacing: 1, marginBottom: 4 },
  residentName: { fontSize: 22, fontWeight: '800', color: '#191c1e', letterSpacing: -0.5 },
  locationText: { fontSize: 14, color: '#444651', marginTop: 4, fontWeight: '500' },
  priorityBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  priorityText: { color: '#fff', fontSize: 10, fontWeight: '900' },
  mapContainer: { height: 240, borderRadius: 20, overflow: 'hidden', marginBottom: 20, backgroundColor: '#f3f4f6' },
  mapOverlay: { position: 'absolute', top: 12, left: 12 },
  coordBox: { backgroundColor: 'rgba(255,255,255,0.9)', padding: 10, borderRadius: 16, borderWidth: 1, borderColor: '#edeef0' },
  coordLabel: { fontSize: 8, fontWeight: '800', color: '#757682', letterSpacing: 1 },
  coordVal: { fontSize: 11, fontWeight: '700', color: '#191c1e' },
  actionGrid: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1, height: 56, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  dispatchBtn: { backgroundColor: '#00236f' },
  resolveBtn: { backgroundColor: '#006c49' },
  dispatchBtnText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 0.5 },
  secondaryActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  moduleGrid: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  moduleCard: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  moduleHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  moduleTitle: { fontSize: 11, fontWeight: '700', color: '#444651' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#191c1e', marginBottom: 12, letterSpacing: -0.2 },
  logCard: { backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 10 },
  logLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#6cf8bb22', justifyContent: 'center', alignItems: 'center' },
  logTitle: { fontSize: 14, fontWeight: '700', color: '#191c1e' },
  logTime: { fontSize: 12, color: '#757682' },
  timelineBox: { backgroundColor: '#f8f9fb', borderRadius: 20, padding: 20, marginBottom: 20, borderLeftWidth: 4, borderLeftColor: '#ba1a1a' },
  timelineHeader: { fontSize: 10, fontWeight: '900', color: '#757682', letterSpacing: 1, marginBottom: 16 },
  timelineList: { gap: 16 },
  timelineItem: { flexDirection: 'row', gap: 12 },
  timelineLeft: { alignItems: 'center', width: 12 },
  timelineDotSmall: { width: 8, height: 8, borderRadius: 4, marginTop: 4 },
  timelineBridge: { width: 2, flex: 1, backgroundColor: '#edeef0', marginVertical: 4 },
  timelineRight: { flex: 1 },
  logAction: { fontSize: 11, fontWeight: '800', color: '#191c1e' },
  logNotes: { fontSize: 12, color: '#444651', marginTop: 2, lineHeight: 16 },
  logTimestamp: { fontSize: 10, color: '#757682', marginTop: 4, fontWeight: '600' },
  emptyLog: { fontSize: 12, color: '#757682', fontStyle: 'italic', textAlign: 'center' },
  responderList: { gap: 12, marginTop: 10 },
  responderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  responderInfo: { gap: 2 },
  responderName: { fontSize: 13, fontWeight: '700', color: '#191c1e' },
  responderStatus: { fontSize: 10, color: '#757682', fontWeight: '600' },
  activePulse: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#6cf8bb' },
  telemetryGrid: { flexDirection: 'row', gap: 16, marginTop: 10 },
  telItem: { flex: 1, backgroundColor: '#f3f4f6', borderRadius: 12, padding: 10 },
  telVal: { fontSize: 14, fontWeight: '800', color: '#00236f' },
  telLabel: { fontSize: 9, fontWeight: '700', color: '#757682' },
});
