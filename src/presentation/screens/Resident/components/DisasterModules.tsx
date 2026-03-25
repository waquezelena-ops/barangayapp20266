import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, Image, 
  Dimensions, ActivityIndicator 
} from 'react-native';
import { WebView } from 'react-native-webview';
import { 
  ShieldAlert, MapPin, Package, Heart, Users, ChevronRight, 
  AlertTriangle, Info, Navigation 
} from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';

const { width } = Dimensions.get('window');

interface DisasterModulesProps {
  isSafe: boolean;
  reportSafeStatus: () => void;
  centers: any[];
  allocations: any[];
}

export const DisasterStatus: React.FC<{ isSafe: boolean; reportSafeStatus: () => void }> = ({ isSafe, reportSafeStatus }) => (
  <>
    <Animatable.View animation="pulse" iterationCount="infinite" style={styles.alertBanner}>
       <AlertTriangle size={24} color="#fff" />
       <View style={styles.alertTextContent}>
          <Text style={styles.alertTitle}>DISASTER RESPONSE ACTIVE</Text>
          <Text style={styles.alertSubtitle}>Follow all local authority instructions.</Text>
       </View>
    </Animatable.View>

    <View style={styles.safetyCard}>
       <View style={styles.safetyHeader}>
          <Heart size={20} color={isSafe ? '#006c49' : '#ba1a1a'} fill={isSafe ? '#006c49' : 'transparent'} />
          <Text style={styles.safetyTitle}>Personal Safety Status</Text>
       </View>
       <Text style={styles.safetyDesc}>
          {isSafe ? 'You have marked yourself as SAFE.' : 'Broadcast your safety status to the Barangay Command Center.'}
       </Text>
       <TouchableOpacity 
         style={[styles.safeBtn, isSafe && styles.safeBtnActive]} 
         onPress={reportSafeStatus}
         disabled={isSafe}
       >
          <Text style={styles.safeBtnText}>{isSafe ? 'REPORTED SAFE' : 'I AM SAFE'}</Text>
       </TouchableOpacity>
    </View>
  </>
);

export const EvacuationMap: React.FC<{ centers: any[] }> = ({ centers }) => (
  <>
    <Text style={styles.sectionTitle}>Nearest Evacuation Centers</Text>
    <View style={styles.mapContainer}>
       <WebView
         originWhitelist={['*']}
         source={{ html: `
           <!DOCTYPE html>
           <html>
           <head>
             <meta name="viewport" content="width=device-width, initial-scale=1.0">
             <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
             <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
             <style>
                body { margin: 0; }
                #map { height: 100vh; width: 100vw; }
                .center-marker { 
                   background: #00236f; width: 12px; height: 12px; border-radius: 50%;
                   border: 2px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.3);
                }
             </style>
           </head>
           <body>
             <div id="map"></div>
             <script>
                const map = L.map('map').setView([14.612, 121.056], 15);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
                
                ${centers.map(c => `
                   L.marker([14.612, 121.056], { 
                      icon: L.divIcon({ className: 'center-marker' }) 
                   }).addTo(map).bindPopup('<b>${c.name}</b><br/>Status: ${c.status.toUpperCase()}');
                `).join('')}
             </script>
           </body>
           </html>
         ` }}
         style={{ flex: 1 }}
       />
    </View>

    <View style={styles.centerList}>
       {centers.map(center => (
         <View key={center.id} style={styles.centerRow}>
            <View style={styles.centerInfo}>
               <Text style={styles.centerName}>{center.name}</Text>
               <Text style={styles.centerLoc}>{center.location_address}</Text>
            </View>
            <View style={styles.centerRight}>
               <Text style={styles.occupancyText}>{center.current_occupancy}/{center.capacity}</Text>
               <Navigation size={18} color="#00236f" />
            </View>
         </View>
       ))}
    </View>
  </>
);

export const ReliefAllocations: React.FC<{ allocations: any[] }> = ({ allocations }) => (
  <>
    <Text style={styles.sectionTitle}>Relief Allocations</Text>
    {allocations.map(alloc => (
      <View key={alloc.id} style={styles.reliefCard}>
         <View style={styles.reliefIcon}>
            <Package size={24} color="#00236f" />
         </View>
         <View style={styles.reliefContent}>
            <Text style={styles.reliefEvent}>{alloc.relief_distributions?.event_name}</Text>
            <Text style={styles.reliefStatus}>{alloc.status.toUpperCase()}</Text>
         </View>
         {alloc.status === 'eligible' && (
           <View style={styles.qrPlaceholder}>
              <Text style={styles.qrText}>PRESENT ID TO CLAIM</Text>
           </View>
         )}
      </View>
    ))}

    {allocations.length === 0 && (
      <View style={styles.infoBox}>
         <Info size={18} color="#757682" />
         <Text style={styles.infoText}>No active relief allocations found for your profile.</Text>
      </View>
    )}
  </>
);

const styles = StyleSheet.create({
  alertBanner: { backgroundColor: '#ba1a1a', flexDirection: 'row', padding: 16, borderRadius: 16, alignItems: 'center', gap: 12, marginBottom: 20 },
  alertTextContent: { flex: 1 },
  alertTitle: { color: '#fff', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  alertSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '600' },
  safetyCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  safetyHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  safetyTitle: { fontSize: 16, fontWeight: '800', color: '#191c1e' },
  safetyDesc: { fontSize: 13, color: '#444651', marginBottom: 20, lineHeight: 18 },
  safeBtn: { height: 52, borderRadius: 16, backgroundColor: '#ba1a1a', justifyContent: 'center', alignItems: 'center' },
  safeBtnActive: { backgroundColor: '#006c49' },
  safeBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#191c1e', marginBottom: 12, marginTop: 10 },
  mapContainer: { height: 200, borderRadius: 20, overflow: 'hidden', marginBottom: 16, backgroundColor: '#edeef0' },
  centerList: { marginBottom: 24 },
  centerRow: { backgroundColor: '#fff', padding: 16, borderRadius: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  centerInfo: { flex: 1 },
  centerName: { fontSize: 14, fontWeight: '700', color: '#191c1e' },
  centerLoc: { fontSize: 11, color: '#757682', marginTop: 2 },
  centerRight: { alignItems: 'flex-end', gap: 4 },
  occupancyText: { fontSize: 12, fontWeight: '800', color: '#00236f' },
  reliefCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 12 },
  reliefIcon: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#f0f4ff', justifyContent: 'center', alignItems: 'center' },
  reliefContent: { flex: 1 },
  reliefEvent: { fontSize: 15, fontWeight: '800', color: '#191c1e' },
  reliefStatus: { fontSize: 11, fontWeight: '700', color: '#1e3a8a', marginTop: 4 },
  qrPlaceholder: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#fff9e6', borderRadius: 8, borderWidth: 1, borderColor: '#ffe082' },
  qrText: { fontSize: 8, fontWeight: '900', color: '#b45309' },
  infoBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, backgroundColor: '#f3f4f6', borderRadius: 12 },
  infoText: { fontSize: 12, color: '#757682', flex: 1 },
});
