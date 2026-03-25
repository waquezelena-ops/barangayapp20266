import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, 
  Image, Animated, Dimensions, ScrollView 
} from 'react-native';
import { 
  ShieldAlert as SOS, FolderOpen, Activity, 
  ShoppingBag, Gift, Newspaper, LayoutGrid, 
  Award, Leaf, TriangleAlert, Smartphone, 
  Clock, Lock, Gavel, FileText, HeartPulse, Scale
} from 'lucide-react-native';
import { LinearGradient } from "expo-linear-gradient";
import * as Animatable from "react-native-animatable";

const { width } = Dimensions.get("window");

// ── Maintenance Alert ──────────────────────────────────────────────────

export const MaintenanceAlert: React.FC<{ stuckCount: number }> = ({ stuckCount }) => {
  if (stuckCount === 0) return null;
  return (
    <Animatable.View animation="pulse" iterationCount="infinite" style={styles.alertBanner}>
      <TriangleAlert size={48} color="#ba1a1a" />
      <View style={styles.alertTextContent}>
        <Text style={styles.alertTitle}>SYSTEM ADVISORY</Text>
        <Text style={styles.alertSub}>Your connection is limited. Some services may be delayed.</Text>
      </View>
    </Animatable.View>
  );
};

// ── Verification Banner ────────────────────────────────────────────────

export const VerificationBanner: React.FC<{ 
  profile: any; 
  onNavigate: () => void; 
}> = ({ profile, onNavigate }) => {
  if (profile?.status === "verified") return null;
  return (
    <TouchableOpacity style={[styles.alertBanner, { backgroundColor: "#f0f3ff", borderColor: "#00236f22" }]} onPress={onNavigate}>
      <SOS size={20} color="#00236f" />
      <View style={styles.alertTextContent}>
        <Text style={[styles.alertTitle, { color: "#001d4a" }]}>IDENTITY UNVERIFIED</Text>
        <Text style={[styles.alertSub, { color: "#00236f" }]}>Complete verification to unlock all portal features.</Text>
      </View>
      <TouchableOpacity style={[styles.verifyBtn, { backgroundColor: "#00236f" }]} onPress={onNavigate}>
        <Text style={styles.verifyBtnText}>GET VERIFIED</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

// ── Hero Section ───────────────────────────────────────────────────────

export const DashboardHero: React.FC<{ 
  profile: any; 
  homeAnim: Animated.Value; 
  homeSosAnim: Animated.Value; 
  activeSOS: any;
  onSOSPress: () => void;
}> = ({ profile, homeAnim, homeSosAnim, activeSOS, onSOSPress }) => (
  <Animated.View style={{ 
    opacity: homeAnim, 
    transform: [{ translateY: homeAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] 
  }}>
    <View style={styles.heroSection}>
      <View style={styles.heroHeader}>
        <Text style={styles.heroTagline}>WELCOME BACK,</Text>
        <Text style={styles.heroName}>{profile?.fullName || "RESIDENT"}</Text>
      </View>

      <Animated.View style={{ 
        opacity: homeSosAnim, 
        transform: [{ scale: homeSosAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] 
      }}>
        <TouchableOpacity style={styles.sosCard} activeOpacity={0.9} onPress={onSOSPress}>
          <View style={styles.sosCardContent}>
            <View style={styles.sosIconCircle}>
              <SOS size={32} color="#fff" fill="#fff" />
            </View>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.sosCardTitle} adjustsFontSizeToFit numberOfLines={1}>
                {activeSOS ? "EMERGENCY ACTIVE" : "EMERGENCY SOS"}
              </Text>
              <Text style={styles.sosCardSub} numberOfLines={1}>
                {activeSOS ? "Help is on the way" : "Direct line to responders"}
              </Text>
            </View>
          </View>
          <View style={[styles.sosActionBtn, activeSOS && { backgroundColor: "#ba1a1a" }]}>
            <Text style={[styles.sosActionText, activeSOS && { color: "#fff" }]}>
              {activeSOS ? "VIEW STATUS" : "TAP TO REPORT"}
            </Text>
            {activeSOS ? <Clock size={16} color="#fff" /> : <Smartphone size={16} color="#5c0008" />}
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  </Animated.View>
);

// ── Quick Services Bento Grid ──────────────────────────────────────────

export const QuickServicesBento: React.FC<{
  profile: any;
  homeBentoAnim: Animated.Value;
  onServicePress: (service: string, subView?: string) => void;
  onSubViewPress: (subView: string) => void;
  checkVerification: (callback: () => void) => void;
}> = ({ profile, homeBentoAnim, onServicePress, onSubViewPress, checkVerification }) => (
  <Animated.View style={{ 
    opacity: homeBentoAnim, 
    transform: [{ translateY: homeBentoAnim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] 
  }}>
    <View style={styles.bentoHeader}><Text style={styles.bentoTitle}>Community Services</Text></View>
    <View style={styles.bentoGrid}>
      <BentoItem 
        label="Clearance" sub={profile?.status === "unverified" ? "LOCKED" : "Apply Now"} 
        icon={<FolderOpen size={24} color="#00236f" />} color="#f0f3ff"
        locked={profile?.status === "unverified"}
        onPress={() => checkVerification(() => onServicePress("services", "request"))}
        delay={200}
      />
      <BentoItem 
        label="Disaster & Relief" sub={profile?.status === "unverified" ? "LOCKED" : "Safe Zones & Aid"}
        icon={<SOS size={24} color="#ba1a1a" />} color="#ffdad6"
        locked={profile?.status === "unverified"}
        onPress={() => checkVerification(() => onSubViewPress("disaster"))}
        delay={300}
      />
      <BentoItem 
        label="Health" sub={profile?.status === "unverified" ? "LOCKED" : "ACTIVE"}
        icon={<Activity size={24} color="#00714d" />} color="#e6fcf5"
        locked={profile?.status === "unverified"}
        onPress={() => checkVerification(() => onServicePress("services", "health"))}
        delay={400}
      />
      <BentoItem 
        label="Market" sub={profile?.status === "unverified" ? "LOCKED" : "Shop Local"}
        icon={<ShoppingBag size={24} color="#00236f" />} color="#f0f3ff"
        locked={profile?.status === "unverified"}
        onPress={() => checkVerification(() => onSubViewPress("market"))}
        delay={500}
      />
    </View>
  </Animated.View>
);

// ── Status Quick View ────────────────────────────────────────────────
const StatusCard = ({ label, value, status, icon: Icon, color, bg, onPress }: any) => {
  const isCompleted = status === 'ready' || status === 'resolved' || status === 'completed' || status === 'claimed';
  const isPending = status === 'pending' || status === 'processing' || status === 'submitted';
  const isRejected = status === 'rejected' || status === 'cancelled';

  return (
    <TouchableOpacity 
      style={[styles.statusCard, { backgroundColor: bg }]} 
      onPress={onPress} 
      activeOpacity={0.8}
    >
      <View style={styles.statusCardTop}>
        <View style={[styles.statusIconBox, { backgroundColor: color + '20' }]}>
          <Icon size={18} color={color} />
        </View>
        <View style={[
          styles.statusIndicator, 
          { backgroundColor: isCompleted ? '#007a5e' : isRejected ? '#ba1a1a' : '#d46b08' }
        ]} />
      </View>
      <View style={styles.statusCardBody}>
        <Text style={styles.statusLabel}>{label}</Text>
        <Text style={styles.statusValue} numberOfLines={2}>{value}</Text>
      </View>
      <View style={[styles.statusTagContainer, { backgroundColor: color + '15' }]}>
        <Text style={[styles.statusTagText, { color: color }]}>{status?.toUpperCase().replace('_', ' ') || 'PENDING'}</Text>
      </View>
    </TouchableOpacity>
  );
};

interface DashboardQuickStatusProps {
  documents: any[];
  nextAppointment: any;
  luponCases: any[];
  queuedItems: any[];
  onDocPress: (doc: any) => void;
  onHealthPress: (appt: any) => void;
  onLuponPress: (caseData: any) => void;
}

export const DashboardQuickStatus: React.FC<DashboardQuickStatusProps> = ({ 
  documents, nextAppointment, luponCases, queuedItems, onDocPress, onHealthPress, onLuponPress 
}) => {
  const docHistory = [...(documents || []), ...queuedItems.filter(q => q.table === 'documents')];
  const luponHistory = [...(luponCases || []), ...queuedItems.filter(q => q.table === 'lupon_cases')];
  const healthQueued = queuedItems.filter(q => q.table === 'health_appointments');

  const renderServiceSection = (
    title: string, 
    sub: string, 
    items: any[], 
    type: 'doc' | 'health' | 'lupon', 
    icon: any, 
    baseColor: string, 
    baseBg: string
  ) => {
    const hasItems = items.length > 0 || (type === 'health' && nextAppointment);
    if (!hasItems) return null;

    return (
      <Animatable.View animation="fadeInUp" duration={800} style={styles.serviceSection}>
        <View style={styles.serviceHeader}>
          <View style={[styles.serviceIconContainer, { backgroundColor: baseColor + '15' }]}>
            {icon}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.serviceTitle}>{title}</Text>
            <Text style={styles.serviceSub}>{sub}</Text>
          </View>
        </View>
        
        <View 
          style={styles.serviceList}
        >
          {type === 'health' ? (
            <>
              {nextAppointment && (
                <StatusCard 
                  label="UPCOMING" 
                  value={`${nextAppointment.service_type || "Health Check"} \n${nextAppointment.date}`} 
                  status={nextAppointment.status} 
                  icon={Activity} 
                  color="#00714d" 
                  bg="#f0fdf4" 
                  onPress={() => onHealthPress(nextAppointment)}
                />
              )}
              {healthQueued.map((q, idx) => (
                <StatusCard 
                  key={`qh-${idx}`}
                  label="QUEUED"
                  value={q.service_type || "Health Request"}
                  status="syncing"
                  icon={Activity}
                  color="#64748b"
                  bg="#f1f5f9"
                  onPress={() => {}}
                />
              ))}
            </>
          ) : (
            items.slice(0, 5).map((item, idx) => {
              const isQueued = !!item.table;
              const cardIcon = type === 'doc' ? FileText : Scale;
              const titleLabel = isQueued ? "QUEUED" : (type === 'doc' ? "DOCUMENT" : "CASE");
              const displayVal = type === 'doc' ? item.type : item.nature_of_complaint;
              
              return (
                <StatusCard 
                  key={`${type}-${item.id || idx}`}
                  label={titleLabel}
                  value={displayVal}
                  status={item.status}
                  icon={cardIcon}
                  color={isQueued ? "#64748b" : baseColor}
                  bg={isQueued ? "#f1f5f9" : baseBg}
                  onPress={() => isQueued ? {} : (type === 'doc' ? onDocPress(item) : onLuponPress(item))}
                />
              );
            })
          )}
        </View>
      </Animatable.View>
    );
  };

  return (
    <View style={styles.activitiesContainer}>
      <View style={styles.mainSectionHeader}>
        <View style={styles.headerIndicator} />
        <View>
          <Text style={styles.mainSectionTitle}>Track Activities</Text>
          <Text style={styles.mainSectionSub}>RECENT SERVICE TRANSACTIONS</Text>
        </View>
      </View>

      {renderServiceSection(
        "Documents", 
        "LATEST REQUESTS", 
        docHistory, 
        'doc', 
        <FileText size={18} color="#00236f" />, 
        "#00236f", 
        "#f0f5ff"
      )}
      
      {renderServiceSection(
        "Health Care", 
        "MEDICAL SCHEDULE", 
        healthQueued, 
        'health', 
        <HeartPulse size={18} color="#00714d" />, 
        "#00714d", 
        "#f0fdf4"
      )}
      
      {renderServiceSection(
        "Lupon Cases", 
        "LEGAL FILINGS", 
        luponHistory, 
        'lupon', 
        <Scale size={18} color="#ba1a1a" />, 
        "#ba1a1a", 
        "#fef2f2"
      )}

      {docHistory.length === 0 && !nextAppointment && healthQueued.length === 0 && luponHistory.length === 0 && (
        <Animatable.View animation="fadeIn" style={styles.emptyActivities}>
          <Clock size={32} color="#cbd5e1" />
          <Text style={styles.emptyActivitiesText}>No recent activities to track</Text>
        </Animatable.View>
      )}
    </View>
  );
};


const BentoItem = ({ label, sub, icon, color, locked, onPress, delay }: any) => (
  <Animatable.View animation="fadeInUp" delay={delay} duration={600} style={{ width: (width - 60) / 2 }}>
    <TouchableOpacity style={[styles.bentoItem, locked && styles.bentoLocked]} onPress={onPress}>
      {locked && <View style={styles.lockIcon}><Lock size={14} color="#ba1a1a" /></View>}
      <View style={[styles.bentoIconBox, { backgroundColor: color }]}>{icon}</View>
      <View>
        <Text style={styles.bentoLabel}>{label}</Text>
        <Text style={styles.bentoSub}>{sub}</Text>
      </View>
    </TouchableOpacity>
  </Animatable.View>
);

// ── Horizontal Image Gallery ──────────────────────────────────────────

export const DashboardGallery: React.FC<{
  title: string;
  sub: string;
  items: any[];
  onSeeAll: () => void;
  emptyLabel: string;
  emptyIcon: React.ReactNode;
  badgeColor?: string;
  badgeText?: string;
  badgeIcon?: React.ReactNode;
}> = ({ title, sub, items, onSeeAll, emptyLabel, emptyIcon, badgeColor = "#f0f3ff", badgeText = "SEE ALL", badgeIcon }) => (
  <View style={{ marginBottom: 24 }}>
    <View style={styles.sectionHeader}>
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSub}>{sub}</Text>
      </View>
      <TouchableOpacity style={[styles.badge, { backgroundColor: badgeColor }]} onPress={onSeeAll}>
        {badgeIcon}
        <Text style={[styles.badgeText, { marginLeft: badgeIcon ? 4 : 0 }]}>{badgeText}</Text>
      </TouchableOpacity>
    </View>

    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16 }}>
      {items.map((item, index) => (
        <TouchableOpacity key={item.id} style={[styles.agriCard, index > 0 && { marginLeft: 16 }]} onPress={onSeeAll}>
          <Image source={{ uri: item.image_url || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=500' }} style={styles.agriImg} />
          <LinearGradient colors={["transparent", "rgba(0,0,0,0.8)"]} style={styles.agriOverlay}>
            <Text style={styles.agriTitle} numberOfLines={2}>{item.title}</Text>
            <Text style={styles.agriSub} numberOfLines={1}>{item.status?.toUpperCase() || new Date(item.created_at).toLocaleDateString()}</Text>
          </LinearGradient>
        </TouchableOpacity>
      ))}
      {items.length === 0 && (
        <View style={styles.emptyGalleryItem}>
          {emptyIcon}
          <Text style={styles.emptyGalleryText}>{emptyLabel}</Text>
        </View>
      )}
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  alertBanner: { backgroundColor: "#ffdad6", borderRadius: 20, padding: 16, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderColor: "rgba(186, 26, 26, 0.1)", marginBottom: 24 },
  alertTextContent: { flex: 1 },
  alertTitle: { fontSize: 13, fontWeight: "800", color: "#410002" },
  alertSub: { fontSize: 11, color: "#410002", opacity: 0.8 },
  verifyBtn: { backgroundColor: "#ba1a1a", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  verifyBtnText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  heroSection: { marginBottom: 32 },
  heroHeader: { marginBottom: 20 },
  heroTagline: { fontSize: 12, fontWeight: "800", color: "#444651", letterSpacing: 1.5 },
  heroName: { fontSize: 32, fontWeight: "900", color: "#1E3A8A", letterSpacing: -1 },
  sosCard: { backgroundColor: "#5c0008", borderRadius: 32, padding: 24, flexDirection: "row", justifyContent: "space-between", alignItems: "center", elevation: 12 },
  sosCardContent: { flex: 1, flexDirection: "row", alignItems: "center", gap: 16 },
  sosIconCircle: { width: 56, height: 56, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", justifyContent: "center", alignItems: "center" },
  sosCardTitle: { fontSize: 18, fontWeight: "900", color: "#fff", letterSpacing: -0.5 },
  sosCardSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", fontWeight: "600" },
  sosActionBtn: { backgroundColor: "#fff", paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, alignItems: "center", gap: 4 },
  sosActionText: { fontSize: 10, fontWeight: "900", color: "#5c0008" },
  bentoHeader: { marginBottom: 16 },
  bentoTitle: { fontSize: 18, fontWeight: "900", color: "#001d4a" },
  bentoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 32 },
  bentoItem: { backgroundColor: "#fff", borderRadius: 28, padding: 20, gap: 12, elevation: 2, position: "relative" },
  bentoLocked: { opacity: 0.7 },
  lockIcon: { position: "absolute", top: 16, right: 16, zIndex: 10 },
  bentoIconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  bentoLabel: { fontSize: 14, fontWeight: "800", color: "#191c1e" },
  bentoSub: { fontSize: 11, color: "#757682", marginTop: 2, fontWeight: "600" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  sectionTitle: { fontSize: 20, fontWeight: "900", color: "#001d4a" },
  sectionSub: { fontSize: 11, fontWeight: "800", color: "#757682", letterSpacing: 1, textTransform: "uppercase", marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, flexDirection: 'row', alignItems: 'center' },
  badgeText: { fontSize: 10, fontWeight: "900", color: "#757682" },
  activitiesContainer: { marginBottom: 32, gap: 16 },
  mainSectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16, paddingHorizontal: 4 },
  headerIndicator: { width: 4, height: 24, backgroundColor: '#00236f', borderRadius: 2 },
  mainSectionTitle: { fontSize: 20, fontWeight: '900', color: '#191c1e', letterSpacing: -0.5 },
  mainSectionSub: { fontSize: 9, fontWeight: '900', color: '#94a3b8', letterSpacing: 1 },
  serviceSection: { backgroundColor: '#fff', borderRadius: 32, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 12, elevation: 2, borderWidth: 1, borderColor: '#f1f5f9' },
  serviceHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  serviceIconContainer: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  serviceTitle: { fontSize: 16, fontWeight: '800', color: '#1e293b' },
  serviceSub: { fontSize: 9, fontWeight: '900', color: '#94a3b8', letterSpacing: 1 },
  serviceList: { gap: 12 },
  statusCard: { width: '100%', backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)', flexDirection: 'row', alignItems: 'center', gap: 16 },
  statusCardTop: { width: 44, height: 44, borderRadius: 14, justifyContent: "center", alignItems: "center", position: 'relative' },
  statusIconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  statusIndicator: { width: 10, height: 10, borderRadius: 5, position: 'absolute', top: -4, right: -4, borderWidth: 2, borderColor: '#fff' },
  statusCardBody: { flex: 1, gap: 2 },
  statusLabel: { fontSize: 9, fontWeight: "900", color: "rgba(0,0,0,0.4)", letterSpacing: 0.8 },
  statusValue: { fontSize: 13, fontWeight: "800", color: "#1e293b", lineHeight: 18 },
  statusTagContainer: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusTagText: { fontSize: 9, fontWeight: "900" },
  emptyActivities: { alignItems: 'center', padding: 40, gap: 12 },
  emptyActivitiesText: { fontSize: 13, fontWeight: '700', color: '#94a3b8' },
  agriCard: { width: width * 0.7, height: 160, borderRadius: 24, overflow: 'hidden' },
  agriImg: { width: '100%', height: '100%' },
  agriOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16 },
  agriTitle: { color: '#fff', fontSize: 15, fontWeight: '800' },
  agriSub: { color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '700', marginTop: 4 },
  emptyGalleryItem: { width: width - 48, height: 160, backgroundColor: '#f3f4f6', borderRadius: 24, justifyContent: 'center', alignItems: 'center', gap: 12, borderStyle: 'dashed', borderWidth: 2, borderColor: '#c5c5d3' },
  emptyGalleryText: { fontSize: 13, color: '#757682', fontWeight: '600' },
});
