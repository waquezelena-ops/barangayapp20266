import React from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Modal, Image, Dimensions 
} from 'react-native';
import { 
  XCircle, AlertTriangle, ShieldAlert, ChevronRight 
} from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

// ── Tab Navigator Component ─────────────────────────────────────────────

export const StaffTabNavigator: React.FC<{ 
  tabs: any[]; 
  activeTab: string; 
  setActiveTab: (id: any) => void; 
}> = ({ tabs, activeTab, setActiveTab }) => (
  <View style={styles.tabNavContainer}>
    <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabNav}>
      {tabs.map((tab, idx) => (
        <Animatable.View key={tab.id} animation="fadeInRight" delay={idx * 50} duration={400}>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === tab.id && styles.tabItemActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>{tab.label}</Text>
          </TouchableOpacity>
        </Animatable.View>
      ))}
    </ScrollView>
  </View>
);

// ── Emergency Module View ───────────────────────────────────────────────

export const StaffEmergencyModule: React.FC<{ 
  setShowEmergency: (v: boolean) => void; 
  setShowResponder: (v: boolean) => void; 
}> = ({ setShowEmergency, setShowResponder }) => (
  <ScrollView contentContainerStyle={styles.listContent}>
    <Animatable.Text animation="fadeInLeft" duration={800} style={styles.sectionHeading}>Emergency Command Center</Animatable.Text>
    
    <Animatable.View animation="fadeInUp" duration={800} delay={100}>
      <TouchableOpacity style={styles.emergencyActionCard} onPress={() => setShowEmergency(true)}>
        <View style={styles.emergencyIconBg}>
          <ShieldAlert size={24}  color="#ba1a1a" />
        </View>
        <View style={styles.emergencyMeta}>
          <Text style={styles.emergencyTitle}>Incident Dispatcher</Text>
          <Text style={styles.emergencySub}>Monitor live SOS alerts and coordinate teams.</Text>
        </View>
        <View style={{ padding: 8 }}>
          <ChevronRight size={20} color="#c5c5d3" />
        </View>
      </TouchableOpacity>
    </Animatable.View>

    <Animatable.View animation="fadeInUp" duration={800} delay={200}>
      <TouchableOpacity style={[styles.emergencyActionCard, { marginTop: 16 }]} onPress={() => setShowResponder(true)}>
        <View style={[styles.emergencyIconBg, { backgroundColor: '#eef2ff' }]}>
          <ShieldAlert size={24}  color="#00236f" />
        </View>
        <View style={styles.emergencyMeta}>
          <Text style={styles.emergencyTitle}>Active Responder Mode</Text>
          <Text style={styles.emergencySub}>Enter field mode to respond to assigned incidents.</Text>
        </View>
        <View style={{ padding: 8 }}>
          <ChevronRight size={20} color="#c5c5d3" />
        </View>
      </TouchableOpacity>
    </Animatable.View>
  </ScrollView>
);

// ── File Preview Modal ──────────────────────────────────────────────────

export const FilePreviewModal: React.FC<{ 
  selectedFileUrl: string | null; 
  setSelectedFileUrl: (url: string | null) => void; 
}> = ({ selectedFileUrl, setSelectedFileUrl }) => (
  <Modal visible={!!selectedFileUrl} transparent animationType="fade" onRequestClose={() => setSelectedFileUrl(null)}>
    <View style={styles.modalOverlay}>
      <BlurView intensity={90} style={StyleSheet.absoluteFill} tint="dark" />
      <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setSelectedFileUrl(null)} />
      <Animatable.View animation="zoomIn" duration={400} style={styles.previewContainer}>
        <View style={styles.previewHeader}>
          <Text style={styles.previewTitle}>Document Preview</Text>
          <TouchableOpacity onPress={() => setSelectedFileUrl(null)}>
            <XCircle size={28}  color="#fff" />
          </TouchableOpacity>
        </View>
        {selectedFileUrl ? (
          <Image 
            source={{ uri: selectedFileUrl }} 
            style={styles.previewImage} 
            resizeMode="contain" 
          />
        ) : (
          <View style={styles.previewError}>
            <AlertTriangle size={48}  color="#757682" />
            <Text style={styles.previewErrorText}>No image available</Text>
          </View>
        )}
      </Animatable.View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  tabNavContainer: { 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(0,0,0,0.05)',
    height: 70,
    justifyContent: 'center'
  },
  tabNav: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 12, gap: 8 },
  tabItem: { alignItems: 'center', paddingVertical: 8, paddingHorizontal: 16, gap: 4, borderRadius: 18, minWidth: 80 },
  tabItemActive: { backgroundColor: '#1e3a8a' },
  tabLabel: { fontSize: 10, fontWeight: '800', color: '#757682' },
  tabLabelActive: { color: '#fff' },
  listContent: { padding: 20 },
  sectionHeading: { fontSize: 15, fontWeight: '800', color: '#191c1e', marginBottom: 16, letterSpacing: -0.2 },
  emergencyActionCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  emergencyIconBg: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#ffdad6', justifyContent: 'center', alignItems: 'center' },
  emergencyMeta: { flex: 1, marginLeft: 16 },
  emergencyTitle: { fontSize: 16, fontWeight: '700', color: '#191c1e' },
  emergencySub: { fontSize: 12, color: '#757682', marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' },
  previewContainer: { width: width * 0.9, height: width * 1.3, borderRadius: 24, overflow: 'hidden' },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.5)' },
  previewTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  previewImage: { flex: 1, width: '100%', backgroundColor: '#000' },
  previewError: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f3f4f6' },
  previewErrorText: { color: '#757682', fontSize: 14, fontWeight: '700', marginTop: 12 },
});
